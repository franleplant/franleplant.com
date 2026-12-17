/** Audit the public HTTP responses, without a browser or an AI provider. */
import { parse } from "node-html-parser";
import { isDeepStrictEqual } from "node:util";
import { brand } from "../src/data/brand";
import { articles, facts, jsonPath, profileUrl, questions } from "../src/data/profile";

type Check = (name: string, passed: boolean, details: string) => void;

const resources = {
  "/": "text/html",
  "/brand-facts": "text/html",
  "/robots.txt": "text/plain",
  "/sitemap.xml": "application/xml",
  "/llms.txt": "text/plain",
  "/index.md": "text/markdown",
  "/brand-facts.md": "text/markdown",
  [jsonPath]: "application/json",
};

export async function benchmark(base: string, check: Check) {
  const bodies = new Map<string, string>();
  await Promise.all(Object.entries(resources).map(async ([path, type]) => {
    try {
      const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(15000) });
      const mime = response.headers.get("content-type")?.split(";")[0];
      const body = await response.text();
      const valid = response.status === 200 && mime === type && !!body.trim();
      check(`${path} serves ${type}`, valid, `HTTP ${response.status}, received ${mime}`);
      if (valid) bodies.set(path, body);
    } catch (error) {
      check(`Fetch ${path}`, false, String(error));
    }
  }));

  const read = (path: string) => bodies.get(path) ?? "";
  const robots = read("/robots.txt");
  check("Crawlers can read the site", /^user-agent: *\*$/im.test(robots) &&
    /^allow: *\/$/im.test(robots) && !/^disallow: *\//im.test(robots),
    "Expected public pages to be allowed");
  check("Robots points at the canonical sitemap", robots.includes(`Sitemap: ${brand.url}/sitemap.xml`), "Wrong sitemap URL");
  const urls = parse(read("/sitemap.xml")).querySelectorAll("loc").map((node) => node.text);
  check("Sitemap lists both canonical pages", [brand.url, profileUrl].every(url => urls.includes(url)), urls.join(", "));

  const pages = new Map([
    ["/", parse(read("/"))],
    ["/brand-facts", parse(read("/brand-facts"))],
  ]);
  const home = pages.get("/")!;
  const about = pages.get("/brand-facts")!;
  const links = new Set<string>();
  const broken = new Set<string>();
  function recordLink(link: string, source: string) {
    try {
      links.add(new URL(link, source).href);
    } catch {
      broken.add(link);
    }
  }

  for (const [path, doc] of pages) {
    const url = path === "/" ? brand.url : profileUrl;
    const markdown = path === "/" ? "/index.md" : "/brand-facts.md";
    const href = (selector: string) => doc.querySelector(selector)?.getAttribute("href");
    const meta = (key: string) => doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute("content");
    check(`${path} canonical and social URLs agree`, href('link[rel="canonical"]') === url && meta("og:url") === url, url);
    check(`${path} has matching preview metadata`, !!meta("description") && !!meta("og:image") &&
      !!meta("twitter:card") && meta("og:title") === doc.querySelector("title")?.text &&
      meta("og:description") === meta("description"), "Check title, description, Open Graph and Twitter tags");
    check(`${path} advertises Markdown, JSON and llms.txt`,
      href('link[rel="alternate"][type="text/markdown"]') === brand.url + markdown &&
      href('link[rel="alternate"][type="application/json"]') === brand.url + jsonPath &&
      href('link[rel="describedby"]') === "/llms.txt", "Missing discovery link");

    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    doc.querySelectorAll("script,style,dialog,[hidden]").forEach(node => node.remove());
    const headings = doc.querySelectorAll("main h1");
    check(`${path} has one visible main heading naming ${brand.name}`,
      headings.length === 1 && headings[0].text.includes(brand.name), "Missing or duplicate heading");
    doc.querySelectorAll("a[href]").forEach(a => recordLink(a.getAttribute("href")!, url));

    try {
      const graph = scripts.flatMap(s => {
        const data = JSON.parse(s.rawText);
        return data["@graph"] ?? [data];
      });
      const site = graph.find(node => node["@type"] === "WebSite");
      const page = graph.find(node => node["@type"] === "ProfilePage");
      const person = page?.mainEntity;
      check(`${path} connects WebSite and ProfilePage to the same Person`,
        site?.url === brand.url && page?.url === url && page.isPartOf?.["@id"] === site["@id"] &&
        person?.["@type"] === "Person" && person.name === brand.name && person.email === brand.email &&
        person["@id"] === `${brand.url}/#person` && site.author?.["@id"] === person["@id"],
        "Missing or inconsistent entity IDs or fields");
      if (doc === about) {
        const faq = page?.hasPart;
        check("FAQPage matches the visible questions and answers", faq?.["@type"] === "FAQPage" &&
          faq.mainEntity?.length === questions.length && questions.every(({ id, question, answer }, i) => {
            const node = faq.mainEntity[i];
            return node["@id"] === `${profileUrl}#${id}` && node.name === question &&
              node.acceptedAnswer?.text === answer && about.querySelector(`#${id} h3`)?.text === question &&
              about.querySelector(`#${id} p`)?.text === answer;
          }), "Check the HTML anchors, question text and structured data");
      }
    } catch (error) {
      check(`${path} has valid JSON-LD`, false, String(error));
    }
  }

  check("Home and About link to each other", !!home.querySelector('a[href="/brand-facts"]') &&
    !!about.querySelector('a[href="/"]'), "Missing navigation link");
  check("Contact works without opening a dialog", !!home.querySelector('a[href="/brand-facts#contact"]') &&
    !!about.querySelector(`#contact a[href="mailto:${brand.email}"]`), "Missing contact fallback");
  const content = read("/brand-facts.md");
  const work = [...brand.notableProjects, ...articles];
  check("Projects and articles have source links in HTML and Markdown", work.every(({ url, description }) =>
    !!about.querySelector(`a[href="${url}"]`) && content.includes(url) && content.includes(description)),
    "Missing project or article");
  check("Full Markdown includes all answers and contact details", questions.every(q => content.includes(q.answer)) &&
    content.includes(brand.email), "Incomplete Markdown");
  const index = read("/llms.txt");
  check("llms.txt indexes the profile in all formats", index.startsWith(`# ${brand.name}`) &&
    ["/index.md", "/brand-facts", "/brand-facts.md", jsonPath].every(path => index.includes(`(${brand.url}${path})`)),
    "Missing profile or alternate");

  try {
    const data = JSON.parse(read(jsonPath));
    const mismatches = Object.entries(facts).filter(([key, value]) => !isDeepStrictEqual(data[key], value));
    Object.values<string>(data.links ?? {}).forEach(link => recordLink(link, brand.url));
    check("Public JSON matches profile data", !mismatches.length, mismatches.map(([key]) => key).join(", "));
  } catch (error) {
    check("Valid profile JSON", false, String(error));
  }

  for (const text of [index, read("/index.md"), content]) {
    for (const match of text.matchAll(/\]\(([^)]+)\)/g)) recordLink(match[1], brand.url);
  }
  for (const link of links) {
    const { origin, pathname, hash } = new URL(link);
    if (origin !== brand.url) continue;
    if (!bodies.has(pathname) || (hash && !pages.get(pathname)?.getElementById(hash.slice(1)))) {
      broken.add(link);
    }
  }
  check("Internal links and fragment targets resolve", !broken.size, [...broken].join(", "));

  return read("/brand-facts.md");
}
