import { brand } from "@/data/brand";
import { consulting } from "@/data/consulting";
import { facts, jsonPath, profiles, profileUrl } from "@/data/profile";

export function textResponse(text: string, canonical?: string) {
  const type = canonical ? "text/markdown" : "text/plain";
  const links = [`<${brand.url}${jsonPath}>; rel="alternate"; type="application/json"`];
  if (canonical) {
    links.push(`<${canonical}>; rel="canonical"`, `<${facts.links.index}>; rel="describedby"`);
  }
  return new Response(text.trim() + "\n", {
    headers: { "Content-Type": `${type}; charset=utf-8`, Link: links.join(", ") },
  });
}

export function linkList(items: readonly { name: string; url: string; description?: string }[]) {
  return items.map(({ name, url, description }) =>
    `- [${name}](${url})${description ? ` — ${description}` : ""}`
  ).join("\n");
}

export function questionList(items: { question: string; answer: string; url: string; source?: { name: string; url: string } }[]) {
  return items.map(({ question, answer, url, source }) =>
    `### [${question}](${url})\n\n${answer}${source ? ` [${source.name}](${source.url})` : ""}`
  ).join("\n\n");
}

export const serviceLinks = `## Hire ${brand.name}

- [${consulting.title}](${consulting.url})
- [Consulting details (Markdown)](${consulting.markdown}) — Examples and answers to common questions
${linkList(consulting.services.map(({ name, url }) => ({ name, url })))}
- [Discuss a project](${consulting.contact}) — ${brand.email}`;

export const contact = `## Contact

Email [${brand.email}](mailto:${brand.email}) or use the [contact form](${brand.url}/) on the homepage.

${linkList(profiles)}`;

export const resources = `- [NoSleep Javascript](${brand.social.blog}) — Fran’s technical blog
- [Franleplant Arcade](${brand.games}) — Browser games`;

export const summary = `# ${brand.name} (@${brand.handle})

> ${brand.bio}`;

export const sources = `- [Homepage](${brand.url}/)
- [About ${brand.name}](${profileUrl})
- [Profile data (JSON)](${brand.url}${jsonPath})`;
