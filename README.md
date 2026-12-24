# AISaaS Kit website

The official English product site uses the AISaaS tool-first scaffold, Astro static HTML, Kit SEO helpers and a Cloudflare Worker. The builder generates local text only. It never sends app settings to a backend.

## Develop

Use Node.js 24 and pnpm. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Set `CHROME_BIN` to a Chromium executable if Playwright’s matching browser is unavailable.

Run `pnpm typecheck`, `pnpm exec astro check`, `pnpm test` and `pnpm build`. With the preview running, run the full desktop and mobile audit with `SITE_AUDIT=1 AISAAS_JOURNEY_URL='http://127.0.0.1:4321/?utm_source=qa' node tests/business.mjs`. It covers clipboard contents, mobile navigation, offline configuration, structured data, responsive widths and automated WCAG A/AA checks.

## Initial contract

The untouched CLI scaffold is preserved in the first commit. Its demo analyzer, login, checkout, event ingestion and database schema were never deployed. The initial website contract deliberately excludes all demo actions, tables and purchase events. There are no database migrations or storage bindings. Compare changes to the reviewed website baseline in `.aisaas/site-baseline.json` with `aisaas app graph export --json` and `aisaas app graph diff .aisaas/site-baseline.json .aisaas/graph.json --json`.

## Release

Run `aisaas app verify --json`, `aisaas env check --env sandbox --json` and the browser walkthrough before planning. Use separate plans for sandbox.aisaaskit.app and aisaaskit.app. Require a clean commit, green sandbox smoke and browser checks, and explicit owner approval before production. Keep approval references out of Git.

## Sources

- Package contracts come from @aisaaskit/core, @aisaaskit/kit and the CLI schema. Check the installed versions and the npm registry before changing the release badge. Extractors has independent versioning.
- Codex ImageGen created the exploded-stack illustration (23b096a5-c0c0-4acf-883b-c4a158187323) and brand mark (3d3e2a22-1694-45d4-b5ee-425e7ec180f6). Sharp produced public/stack.webp, public/mark.png and public/favicon.png. The 1200 × 630 public/og.png is a browser composition of these assets and site typography.
- Inter and IBM Plex Mono are served locally from Fontsource packages.
- IndexNow verification key lives in `public/bcf446d0659e31f84f580ce3768b8330.txt`; run `npm run indexnow:ping` (or `-- --dry-run`) after production deploys to submit all canonical URLs from `public/sitemap.xml` to `https://api.indexnow.org/indexnow`.
