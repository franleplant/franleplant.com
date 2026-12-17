import { brand } from "../src/data/brand";

interface Env {
  CONTACT_INBOX: string;
  TURNSTILE_SECRET: string;
  SUBMISSIONS: { limit(options: { key: string }): Promise<{ success: boolean }> };
  EMAIL: {
    send(mail: {
      from: string;
      to: string;
      replyTo: string;
      subject: string;
      text: string;
    }): Promise<unknown>;
  };
}

const origins = new Set([brand.url, "https://www.franleplant.com"]);
const maxBytes = 40 * 1024;

function parseMessage(value: unknown) {
  if (!value || typeof value !== "object") return;
  const { name, email, message, token } = value as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 100 ||
    /[\r\n\0]/.test(name) ||
    typeof email !== "string" ||
    email.length > 254 ||
    !/^[^\s@,;<>:"\\\x00-\x1f]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email) ||
    typeof message !== "string" ||
    !message.trim() ||
    message.length > 5000 ||
    typeof token !== "string" ||
    !token ||
    token.length > 2048
  )
    return;
  return { name: name.trim(), email, message: message.trim(), token };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    if (!origin || !origins.has(origin)) return new Response(null, { status: 403 });
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const reply = (status: number) => new Response(null, { status, headers });
    if (new URL(request.url).pathname !== "/") return reply(404);
    if (request.method === "OPTIONS") return reply(204);
    if (request.method !== "POST") return reply(405);
    if (request.headers.get("Content-Type")?.split(";")[0] !== "application/json") return reply(415);
    const size = Number(request.headers.get("Content-Length"));
    if (!size || size > maxBytes) return reply(413);
    if (!env.CONTACT_INBOX || !env.TURNSTILE_SECRET) return reply(503);

    const data = parseMessage(await request.json().catch(() => null));
    if (!data) return reply(400);

    try {
      const ip = request.headers.get("CF-Connecting-IP");
      const quota = await env.SUBMISSIONS.limit({ key: ip ?? "unknown" });
      if (!quota.success) return reply(429);

      const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: data.token, remoteip: ip }),
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(8000),
      });
      if (!verification.ok) return reply(503);
      const result = (await verification.json()) as {
        success: boolean;
        hostname: string;
        action: string;
      };
      if (
        !result.success ||
        result.hostname !== new URL(origin).hostname ||
        result.action !== "contact"
      ) {
        return reply(403);
      }

      // Only the verified private destination receives mail. Never accept a recipient from the browser.
      await env.EMAIL.send({
        from: brand.email,
        to: env.CONTACT_INBOX,
        replyTo: data.email,
        subject: `franleplant.com — Message from ${data.name}`,
        text: `From ${data.name} <${data.email}>\n\n${data.message}`,
      });
      return reply(204);
    } catch {
      // Provider errors can include addresses. Keep them out of logs and responses.
      return reply(503);
    }
  },
};
