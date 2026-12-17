import { facts, profileUrl } from "@/data/profile";

export const dynamic = "force-static";

export function GET() {
  return Response.json(facts, {
    headers: {
      Link: `<${profileUrl}>; rel="canonical", <${facts.links.markdown}>; rel="alternate"; type="text/markdown", <${facts.links.index}>; rel="describedby"`,
    },
  });
}
