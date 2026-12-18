# Beam — secure Cloudflare Worker

Beam retrieves relevant excerpts from the website's generated `beam-knowledge.json` and sends them to an AI model through a server-side Cloudflare Worker. The knowledge index is a snapshot of the website, **not a guarantee of factual accuracy or completeness**.

## Deploy

1. Host the site on an HTTPS domain, including `beam-knowledge.json` at the site root.
2. Edit `wrangler.toml`: set `ALLOWED_ORIGIN` and `SITE_ORIGIN` to your real site origin, with no trailing slash. Review `MODEL` against your Anthropic account's available models.
3. This package now supports **Cloudflare Workers AI** through the `[ai]` binding in `wrangler.toml`. In `beam-server`, run `npx wrangler deploy` after signing into your Cloudflare account. No Anthropic API key is needed for this route. Optional: to use Anthropic instead, remove the `[ai]` binding and set `ANTHROPIC_API_KEY` with `npx wrangler secret put ANTHROPIC_API_KEY`. **Never put provider secrets in the website or ZIP.**
4. Set `endpoint` in the website's `beam-config.js` to the deployed Worker URL, then publish the website.
5. Configure **Cloudflare WAF rate limiting** on the Worker endpoint to prevent automated abuse and unexpected API charges. The old in-memory per-IP limiter was not reliable across Worker instances. For additional bot protection, integrate Cloudflare Turnstile in the website and configure `TURNSTILE_SECRET` on the Worker (the Worker supports validation but the site does not yet include a Turnstile widget).
6. Test from the actual site origin. A local `file://` preview cannot call the Worker because origin access is restricted.

## Safety and quality

- The provider API key is server-side only; CORS restricts browser requests to your site origin. **CORS is not authentication** and does not prevent scripts outside browsers from calling the endpoint; WAF limits and bot verification are important.
- Do not upload private information to the public index. All index entries are publicly retrievable.
- Answers use website excerpts and AI reasoning; the AI may still make mistakes. Beam must not claim that all 64 award programmes have complete historical winners.
- Rebuild `beam-knowledge.json` after publishing updated website content, using the build script included in this release.
- The site must be deployed and the Worker configured before live AI answers work. An offline Worker integration test with a mocked AI provider passed (`node beam-server/test-worker-integration.mjs` from the site root). No live paid-provider or deployed-site test has been performed here.

## November 3 continuation
The Worker now uses native Cloudflare Workers AI when `env.AI` is bound, with the existing Anthropic integration as a fallback. Production use still requires a Cloudflare account, deployment, a real HTTPS site origin, a published `beam-knowledge.json`, a configured browser endpoint, and WAF limits. Cloudflare Workers AI may incur usage charges.

## Connecting the site (T18)

After deploying this worker with its API key stored as a secret, open `beam-config.js` in the site root and set
`BEAM_SERVER_URL` to the worker's public `https://…/ask` URL. Beam still answers from the Lab's own data first
(`beam-facts.js`, the local guide) and sends only the questions it cannot answer locally to the worker. With the
URL left empty, for example on Netlify Drop, Beam runs fully offline.
