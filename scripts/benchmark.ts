/** Audit the public HTTP responses, without a browser or an AI provider. */
import { parse } from "node-html-parser";
import { isDeepStrictEqual } from "node:util";
import { brand } from "../src/data/brand";
import { consulting, consultingUrl } from "../src/data/consulting";
import { articles, facts, jsonPath, profileUrl } from "../src/data/profile";

type Check = (name: string, passed: boolean, details: string) => void;

const resources = {
  "/": "text/html",
  "/ai-consulting": "text/html",
  "/brand-facts": "text/html",
  "/robots.txt": "text/plain",
  "/sitemap.xml": "application/xml",
  "/llms.txt": "text/plain",
  "/index.md": "text/markdown",
  "/ai-consulting.md": "text/markdown",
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
      if (type === "text/markdown") {
        const canonical = path === "/index.md" ? brand.url : brand.url + path.slice(0, -3);
        check(`${path} points back to the canonical HTML`,
          !!response.headers.get("link")?.includes(`<${canonical}>; rel="canonical"`), canonical);
      }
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
  check("Sitemap lists all canonical pages", [brand.url, consultingUrl, profileUrl].every(url => urls.includes(url)), urls.join(", "));

  const pages = new Map([
    ["/", parse(read("/"))],
    ["/ai-consulting", parse(read("/ai-consulting"))],
    ["/brand-facts", parse(read("/brand-facts"))],
  ]);
  const home = pages.get("/")!;
  const about = pages.get("/brand-facts")!;
  const hire = pages.get("/ai-consulting")!;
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
    const url = path === "/" ? brand.url : brand.url + path;
    const markdown = path === "/" ? "/index.md" : path + ".md";
    const href = (selector: string) => doc.querySelector(selector)?.getAttribute("href");
    const meta = (key: string) => doc.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute("content");
    check(`${path} canonical and social URLs agree`, href('link[rel="canonical"]') === url && meta("og:url") === url, url);
    check(`${path} is indexable`, !/noindex|nofollow|nosnippet|none/i.test(meta("robots") ?? ""), meta("robots") ?? "");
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
    const heading = doc === hire ? consulting.title : brand.name;
    check(`${path} has one visible main heading naming ${heading}`,
      headings.length === 1 && headings[0].text.includes(heading), "Missing or duplicate heading");
    doc.querySelectorAll("a[href]").forEach(a => recordLink(a.getAttribute("href")!, url));

    try {
      const graph = scripts.flatMap(s => {
        const data = JSON.parse(s.rawText);
        return data["@graph"] ?? [data];
      });
      const site = graph.find(node => node["@type"] === "WebSite");
      const page = graph.find(node => node["@type"] === (doc === hire ? "WebPage" : "ProfilePage"));
      const person = doc === hire ? page?.author : page?.mainEntity;
      check(`${path} connects WebSite and page to the same Person`,
        site?.url === brand.url && page?.url === url && page.isPartOf?.["@id"] === site["@id"] &&
        person?.["@type"] === "Person" && person.name === brand.name && person.email === brand.email &&
        person["@id"] === `${brand.url}/#person` && site.author?.["@id"] === person["@id"],
        "Missing or inconsistent entity IDs or fields");
      check(`${path} identifies Fran as the provider of each service`, consulting.services.every(({ url, name, description }) => {
        const service = graph.find(node => node["@type"] === "Service" && node["@id"] === url);
        return service?.name === name && service.description === description && service.url === url &&
          service.provider?.["@id"] === person?.["@id"] &&
          person?.makesOffer?.some((offer: { itemOffered?: { "@id": string } }) => offer.itemOffered?.["@id"] === url);
      }), "Check Service, Person and Offer links");
      if (doc !== home) {
        const questions = doc === hire ? consulting.questions : facts.questions;
        const faq = page?.hasPart;
        check(`${path} FAQ matches the visible questions, answers and Markdown`, faq?.["@type"] === "FAQPage" &&
          faq.mainEntity?.length === questions.length && questions.every(({ url, question, answer }, i) => {
            const node = faq.mainEntity[i];
            const anchor = new URL(url).hash;
            return node["@id"] === url && node.name === question && node.acceptedAnswer?.text === answer &&
              doc.querySelector(`${anchor} h3`)?.text === question && doc.querySelector(`${anchor} p`)?.text === answer &&
              read(markdown).includes(answer);
          }), "Check the HTML anchors, question text and structured data");
      }
    } catch (error) {
      check(`${path} has valid JSON-LD`, false, String(error));
    }
  }

  check("Home and About link to each other", !!home.querySelector('a[href="/brand-facts"]') &&
    !!about.querySelector('a[href="/"]'), "Missing navigation link");
  check("Visitors can find consulting from Home and About", [home, about].every(doc =>
    !!doc.querySelector('a[href="/ai-consulting"]')), "Missing consulting link");
  check("Contact works without opening a dialog", [home, hire].every(doc =>
    !!doc.querySelector('a[href="/brand-facts#contact"]')) && [about, hire].every(doc =>
    !!doc.querySelector(`#contact a[href="mailto:${brand.email}"]`)), "Missing contact fallback");
  const content = read("/brand-facts.md");
  const work = [...brand.notableProjects, ...articles];
  check("Projects and articles have source links in HTML and Markdown", work.every(({ url, description }) =>
    !!about.querySelector(`a[href="${url}"]`) && content.includes(url) && content.includes(description)),
    "Missing project or article");
  const consultingText = read("/ai-consulting.md");
  check("Consulting examples and project are visible in HTML and Markdown", consulting.services.every(
    ({ id, name, description, example, url }) => hire.querySelector(`#${id} h2 a`)?.text === name &&
      [description, example].every(text => hire.querySelector(`#${id}`)?.text.includes(text) && consultingText.includes(text)) &&
      consultingText.includes(url)) && !!hire.querySelector(`a[href="${consulting.project.url}"]`) &&
      consultingText.includes(consulting.project.url), "Missing service, example or project");
  const index = read("/llms.txt");
  check("Machine-readable pages link to services and hiring details",
    [index, read("/index.md"), content, consultingText].every(text =>
      [consultingUrl, consulting.contact, brand.email, ...consulting.services.map(service => service.url)]
        .every(item => text.includes(item))), "Incomplete service or contact links");
  check("llms.txt indexes the profile in all formats", index.startsWith(`# ${brand.name}`) &&
    ["/index.md", "/brand-facts", "/brand-facts.md", "/ai-consulting", "/ai-consulting.md", jsonPath].every(path => index.includes(`(${brand.url}${path})`)),
    "Missing profile or alternate");

  try {
    const data = JSON.parse(read(jsonPath));
    const mismatches = Object.entries(facts).filter(([key, value]) => !isDeepStrictEqual(data[key], value));
    Object.values<string>(data.links ?? {}).forEach(link => recordLink(link, brand.url));
    check("Public JSON matches profile data", !mismatches.length, mismatches.map(([key]) => key).join(", "));
  } catch (error) {
    check("Valid profile JSON", false, String(error));
  }

  for (const text of [index, read("/index.md"), content, consultingText]) {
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
