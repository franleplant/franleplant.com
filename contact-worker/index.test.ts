import test from "node:test";
import assert from "node:assert/strict";
import worker from "./index";

const form = { name: "Visitor", email: "visitor@example.com", message: "Hello", token: "valid" };
const origin = "https://www.franleplant.com";
const env = {
  CONTACT_INBOX: "owner@example.net",
  TURNSTILE_SECRET: "test-only",
  SUBMISSIONS: { limit: async () => ({ success: true }) },
  EMAIL: { send: async () => assert.fail("Unexpected email") },
};

function post(fields = {}, site = origin) {
  const body = JSON.stringify({ ...form, ...fields });
  return new Request("https://contact.franleplant.com/", {
    method: "POST",
    body,
    headers: {
      "Content-Type": "application/json",
      Origin: site,
      "Content-Length": String(Buffer.byteLength(body)),
    },
  });
}

test("rejects unrelated sites, invalid fields, extra recipients in reply addresses, and oversized messages", async () => {
  assert.equal((await worker.fetch(post({}, "https://example.com"), env)).status, 403);
  for (const fields of [
    { name: "A\r\nBcc: other@example.net" },
    { message: "  " },
    { email: "a@example.com,b@example.com" },
    { email: "a@example.com\nBcc: e@example.net" },
    { token: "" },
    { name: 1 },
    { message: "X".repeat(5001) },
  ]) {
    assert.equal((await worker.fetch(post(fields), env)).status, 400);
  }
  assert.equal((await worker.fetch(post({ message: "X".repeat(50000) }), env)).status, 413);
});

test("accepts preflight requests from both public site origins", async () => {
  for (const site of [origin, "https://franleplant.com"]) {
    const request = new Request("https://contact.franleplant.com/", {
      method: "OPTIONS",
      headers: { Origin: site },
    });
    const response = await worker.fetch(request, env);
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), site);
  }
});

test("fails closed when secrets are missing or the rate limit is reached", async () => {
  assert.equal((await worker.fetch(post(), { ...env, CONTACT_INBOX: "" })).status, 503);
  const limited = { limit: async () => ({ success: false }) };
  assert.equal((await worker.fetch(post(), { ...env, SUBMISSIONS: limited })).status, 429);
});

const verified = { success: true, action: "contact", hostname: "www.franleplant.com" };

test("checks Turnstile success, action, and hostname", async (t) => {
  const verify = t.mock.method(globalThis, "fetch");
  for (const result of [{ success: false }, { hostname: "example.org" }, { action: "wrong" }]) {
    verify.mock.mockImplementation(async () => Response.json({ ...verified, ...result }));
    assert.equal((await worker.fetch(post(), env)).status, 403);
  }
});

test("routes only to the secret inbox and permits replies to the visitor", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json(verified));
  const send = t.mock.fn(async (_: unknown) => {});
  const result = await worker.fetch(post({ to: "other@example.net" }), { ...env, EMAIL: { send } });
  assert.equal(result.status, 204);
  assert.equal(result.headers.get("Access-Control-Allow-Origin"), origin);
  assert.deepEqual(send.mock.calls[0].arguments[0], {
    from: "hi@franleplant.com",
    to: env.CONTACT_INBOX,
    replyTo: form.email,
    subject: "franleplant.com — Message from Visitor",
    text: "From Visitor <visitor@example.com>\n\nHello",
  });
  assert.equal(await result.text(), "");
});

test("does not leak provider errors", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json(verified));
  const send = async () => {
    throw Error(env.CONTACT_INBOX);
  };
  const result = await worker.fetch(post(), { ...env, EMAIL: { send } });
  assert.equal(result.status, 503);
  assert.equal(await result.text(), "");
});
