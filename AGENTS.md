# AGENTS.md — aisaaskit

## Hard Engineering Redlines

1. **Zero-JS First Paint & Zero Login Wall**: Public landing, pricing, docs and tool pages MUST render complete core HTML via React 19 + Vite 6 + Tailwind CSS v4 + Hono static SSR prerendering (`scripts/prerender.mjs`). Never gate public entry behind a login wall.
2. **SEO/GEO Component Parity**:
   - Keep exactly one `<h1>` per page and keep `<title>` within 60 characters.
   - Always drive `FaqAccordion` visible `<details>` markup and `FAQPage` JSON-LD from the exact same data array.
   - Wrap asynchronous result containers in `ResultSpacer` with an explicit `min-height` to prevent CLS.
   - Use native SSR `<a href>` for internal links (`RelatedLinks`) and `<picture>` with explicit `width`/`height` (`ResponsivePicture`).
3. **Single Source of Truth for Tracking**: Declare all events in `shared/tracking.ts`. Never delete funnel-referenced events without updating `.aisaas/profile.yaml` and passing `aisaaskit project graph diff`.
4. **QA Traffic Isolation**: Client and server tracking MUST isolate `utm_source=qa`, `internal=1`, and `X-AISaaS-QA: 1` as `is_internal: true`.
5. **Environment Isolation, Custom-Domain CSP & Deploy Discipline**: Never share D1/R2/KV IDs between `sandbox` and `production`. Keep `https://static.cloudflareinsights.com` (`script-src`) and `https://cloudflareinsights.com` (`connect-src`) in `SITE_CSP` for custom-domain Web Analytics compliance. Always run `aisaaskit project verify --json`, `aisaaskit qa seo --json`, `aisaaskit project env check --env <env> --json`, and `aisaaskit deploy plan --env <env> --json` before pushing.
