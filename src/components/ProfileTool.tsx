"use client";

import { useEffect } from "react";

// WebMCP is optional. The same public information is linked in the HTML.
type ModelContext = {
  registerTool(tool: {
    name: string;
    description: string;
    inputSchema: { type: "object"; properties: object; additionalProperties: false };
    annotations: { readOnlyHint: true };
    execute: (input: unknown, options?: { signal?: AbortSignal }) => Promise<string>;
  }, options: { signal: AbortSignal }): Promise<void> | void;
};

export function ProfileTool({ jsonPath }: { jsonPath: string }) {
  useEffect(() => {
    const context = (document as Document & { modelContext?: ModelContext }).modelContext;
    if (!context?.registerTool) return;

    const controller = new AbortController();
    const register = async () => {
      await context.registerTool({
        name: "get_fran_profile",
        description: "Read Fran Guijarro’s AI adoption consulting services, internal AI tools, training, hiring details, bio, projects and articles with source URLs.",
        inputSchema: { type: "object", properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true },
        async execute(_, { signal } = {}) {
          const response = await fetch(jsonPath, { signal });
          if (!response.ok) throw new Error("Could not load the public profile.");
          return response.text();
        },
      }, { signal: controller.signal });
    };
    register().catch(() => {
      // Registration can be unavailable in restricted browser contexts.
    });
    return () => controller.abort();
  }, [jsonPath]);
  return null;
}
