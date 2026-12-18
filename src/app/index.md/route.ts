import { brand } from "@/data/brand";
import { facts } from "@/data/profile";
import { contact, resources, serviceLinks, sources, textResponse } from "../markdown";

export const dynamic = "force-static";

export function GET() {
  return textResponse(`# ${brand.name} (@${brand.handle})

> ${brand.role} in ${brand.location}

${brand.introduction}

${serviceLinks}

## Explore

- [Projects, writing and Q&A](${facts.links.markdown})
${resources}

${contact}

## Sources

${sources}`, brand.url);
}
