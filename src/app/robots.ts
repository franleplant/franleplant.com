import type { MetadataRoute } from "next";
import { brand } from "@/data/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: [
        "*", "OAI-SearchBot", "ChatGPT-User", "GPTBot",
        "Claude-SearchBot", "Claude-User", "ClaudeBot", "anthropic-ai",
        "PerplexityBot", "Perplexity-User", "Google-Extended", "Bytespider", "CCBot",
      ],
      allow: "/",
    },
    sitemap: `${brand.url}/sitemap.xml`,
  };
}
