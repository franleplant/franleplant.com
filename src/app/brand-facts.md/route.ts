import { brand } from "@/data/brand";
import { articles, facts, profileUrl } from "@/data/profile";
import { contact, linkList, questionList, resources, serviceLinks, sources, summary, textResponse } from "../markdown";

export const dynamic = "force-static";

export function GET() {
  return textResponse(`${summary}

- Role — ${brand.role}
- Location — ${brand.location}
- Expertise — ${brand.expertise.join(", ")}
- Technologies — ${brand.technologies.join(", ")}

${serviceLinks}

## [Open source projects](${facts.links.projects})

${linkList(brand.notableProjects)}

## [Selected writing](${facts.links.writing})

${linkList(articles)}

## More from ${brand.handle}

${resources}

## Questions and answers

${questionList(facts.questions)}

${contact}

## Sources

${sources}

Last updated ${brand.lastUpdated}.`, profileUrl);
}
