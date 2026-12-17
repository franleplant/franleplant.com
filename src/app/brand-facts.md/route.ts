import { brand } from "@/data/brand";
import { articles, facts, profileUrl } from "@/data/profile";
import { contact, linkList, resources, sources, summary, textResponse } from "../markdown";

export const dynamic = "force-static";

export function GET() {
  const answers = facts.questions.map(({ question, answer, url, source }) =>
    `### [${question}](${url})\n\n${answer}${source ? ` [${source.name}](${source.url})` : ""}`
  );

  return textResponse(`${summary}

- Role — ${brand.role}
- Location — ${brand.location}
- Expertise — ${brand.expertise.join(", ")}
- Technologies — ${brand.technologies.join(", ")}

## [Open source projects](${facts.links.projects})

${linkList(brand.notableProjects)}

## [Selected writing](${facts.links.writing})

${linkList(articles)}

## More from ${brand.handle}

${resources}

## Questions and answers

${answers.join("\n\n")}

${contact}

## Sources

${sources}

Last updated ${brand.lastUpdated}.`, profileUrl);
}
