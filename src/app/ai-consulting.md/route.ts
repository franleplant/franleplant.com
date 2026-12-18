import { brand } from "@/data/brand";
import { consulting } from "@/data/consulting";
import { contact, questionList, sources, textResponse } from "../markdown";

export const dynamic = "force-static";

export function GET() {
  const { title, introduction, services, project, questions, inquiry, url } = consulting;
  const sections = services.map(({ name, url, description, example }) =>
    `## [${name}](${url})\n\n${description}\n\n${example}`
  );

  return textResponse(`# ${title} — ${brand.name}

> ${introduction}

${sections.join("\n\n")}

## [${project.name}](${project.url})

${project.description}

## Working together

${questionList(questions)}

## [Hire ${brand.name}](${consulting.contact})

${inquiry}

${contact}

## Sources

- [${title}](${url})
${sources}`, url);
}
