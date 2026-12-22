# AGENTS.md — aisaaskit

## Hard Engineering Redlines

1. **Zero-JS First Paint & Zero Login Wall**: Public landing and tool pages MUST render complete core HTML via Astro SSR/static output. Never gate public entry behind a login wall.
2. **SEO/GEO Component Parity**:
   - Keep exactly one `<h1>` per page and keep `<title>` within 60 characters.
   - Always drive `FaqAccordion` visible `<details>` markup and `FAQPage` JSON-LD from the exact same data array.
   - Wrap asynchronous result containers in `ResultSpacer` with an explicit `min-height` to prevent CLS.
   - Use native SSR `<a href>` for internal links (`RelatedLinks`) and `<picture>` with explicit `width`/`height` (`ResponsivePicture`).
3. **Single Source of Truth for Tracking**: Declare all events in `shared/tracking.ts`. Never delete funnel-referenced events without updating `.aisaas/profile.yaml` and passing `aisaas app graph diff`.
4. **QA Traffic Isolation**: Client and server tracking MUST isolate `utm_source=qa`, `internal=1`, and `X-AISaaS-QA: 1` as `is_internal: true`.
5. **Environment Isolation & Deploy Discipline**: Never share D1/R2/KV IDs between `sandbox` and `production`. Always run `aisaas app verify`, `aisaas env check --env <env>`, and `aisaas deploy plan --env <env>` before pushing.
