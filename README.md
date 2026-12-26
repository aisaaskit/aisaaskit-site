# AISaaS Kit website (`aisaaskit.app`)

The official English product portal for AISaaS Kit runs on the AISaaS `tool-first` architecture: **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + Hono**, build-time static SSR prerendering (`scripts/prerender.mjs`), `@aisaaskit/kit` SEO/GEO & MCP helpers, and a Cloudflare Worker. The Playground command builder runs locally in the browser and never sends app settings to a backend.

## Develop

Use Node.js 24 and pnpm. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Set `CHROME_BIN` to a Chromium executable if Playwright’s matching browser is unavailable.

Run `pnpm typecheck`, `pnpm test -- --maxWorkers=1` and `pnpm build` (which runs Vite client build, Vite SSR bundle build and `scripts/prerender.mjs` static HTML output into `dist/`). With a local preview running, run the full desktop and mobile audit with `SITE_AUDIT=1 AISAAS_JOURNEY_URL='http://127.0.0.1:4321/?utm_source=qa' node tests/business.mjs`. It covers clipboard contents, mobile navigation, offline configuration, structured data, responsive widths and automated WCAG A/AA checks.

## Initial contract

The untouched CLI scaffold is preserved in the first commit. Its demo analyzer, login, checkout, event ingestion and database schema were never deployed. The website contract deliberately excludes demo actions, tables and purchase events; public pages render zero-login-wall static SSR HTML while the Worker serves first-party `/e` telemetry, `/api/health`, Hosted Read-Only MCP (`/mcp` and `/.well-known/mcp/server-card.json`) and strict security headers (`SITE_CSP` including Cloudflare Web Analytics custom-domain allowlists). Compare contract changes with `aisaaskit project graph export --json` and `aisaaskit project graph diff .aisaas/site-baseline.json --json`.

## Release

Run `aisaaskit project verify --json`, `aisaaskit qa seo --json`, `aisaaskit project env check --env sandbox --json` and the Playwright browser walkthrough before planning. Use separate plans for `sandbox.aisaaskit.app` and `aisaaskit.app`. Require a clean commit, green sandbox smoke and browser checks, and an explicit human `--approval-token` before production. Keep approval references out of Git.

## Sources

- Package contracts come from `@aisaaskit/core`, `@aisaaskit/kit` and the `aisaaskit` CLI schema (`v0.3.44`). Check installed versions and the npm registry before changing the release badge. `@aisaaskit/extractors` (`v0.1.2`) maintains independent versioning.
- Source code and issue tracker: https://github.com/aisaaskit/kit
- Codex ImageGen created the exploded-stack illustration (`23b096a5-c0c0-4acf-883b-c4a158187323`) and brand mark (`3d3e2a22-1694-45d4-b5ee-425e7ec180f6`). Sharp produced `public/stack.webp`, `public/mark.png` and `public/favicon.png`. The `1200 × 630` `public/og.png` is a browser composition of these assets and site typography.
- Inter and IBM Plex Mono are served locally from Fontsource packages.
- IndexNow verification key lives in `public/bcf446d0659e31f84f580ce3768b8330.txt`; run `npm run indexnow:ping` (or `-- --dry-run`) after production deploys to submit all canonical URLs from `public/sitemap.xml` to `https://api.indexnow.org/indexnow`.
