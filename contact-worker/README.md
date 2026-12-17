# Contact form

The Next.js site posts to `https://contact.franleplant.com/`. The Worker checks the request origin, size, rate, and Turnstile result before sending plain text through Cloudflare Email Service. It uses the visitor’s address only for replies and the message body.

Direct mail to `hi@franleplant.com` follows a separate Cloudflare Email Routing rule. If the destination changes, update that rule and the Worker’s `CONTACT_INBOX` secret to the same verified address. The `TURNSTILE_SECRET` secret must match the public widget key in `src/components/Contact.tsx`. Keep both secrets in Cloudflare.

## Development

From the repository root, run `node --import tsx --test contact-worker/index.test.ts`. The tests mock verification and mail delivery. The development site uses a Turnstile test key. Mock the contact POST for UI tests because the live Worker accepts only the production site.

## Deployment

The Worker deploys independently of the website. Use a signed-in Wrangler session from the repository root.

```sh
npx wrangler deploy -c contact-worker/wrangler.jsonc
```

If a secret needs replacing, use `npx wrangler secret put CONTACT_INBOX -c contact-worker/wrangler.jsonc` or substitute `TURNSTILE_SECRET`. Enter the value at the prompt.
