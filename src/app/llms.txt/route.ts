import { brand } from "@/data/brand";
import { facts } from "@/data/profile";
import { resources, serviceLinks, sources, summary, textResponse } from "../markdown";

export const dynamic = "force-static";

export function GET() {
  return textResponse(`${summary}

${serviceLinks}

## Profile

- [Homepage (Markdown)](${brand.url}/index.md) — Short bio and links
- [Full profile (Markdown)](${facts.links.markdown}) — AI work, technologies, projects, articles, questions and contact
${sources}

## Find a source

- [Open source projects](${facts.links.projects}) — Code repositories and descriptions
- [Selected writing](${facts.links.writing}) — Articles by ${brand.name}
- [Skills and tools](${facts.links.expertise}) — Areas of expertise and technologies
- [Questions and answers](${facts.links.faq}) — AI adoption and coding agents
- [Contact](${facts.links.contact}) — ${brand.email} and social profiles

## More from ${brand.handle}

${resources}
- [GitHub](${brand.social.github})`);
}
