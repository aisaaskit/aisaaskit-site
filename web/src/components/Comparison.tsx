import React from 'react'
import { version } from '../data/landing.js'
import { ResponsivePicture } from './ResponsivePicture.js'

const COLUMNS = [
  'Delivery & Infra',
  'Commerce & FinOps',
  'GEO & Lifecycle',
  '24/7 QA & Evals',
  'Autonomous Loops',
] as const

const TOOLS = [
  [
    'AISaaS Kit',
    '/pricing',
    '$0–$5/mo Cloudflare Workers + portable SQL/S3 adapters',
    'Stripe & Paddle + Hybrid Credits Ledger (14d introCredits)',
    '15-rule GEO SSR (qa seo), Opportunity Wiki & RFC 8058 email',
    'Playwright patrols (?utm_source=qa), qa billing & canary evals',
    '14 L1–L4 Skills, 4-layer margin alerts & blind-replay evolution',
  ],
  [
    'Cloudflare Agents SDK',
    'https://developers.cloudflare.com/agents/',
    'Workers & Durable Objects deployment with Wrangler',
    'Bring your own Stripe/Paddle webhooks & credit ledger',
    'Bring your own SSR meta, JSON-LD & email engine',
    'Define project Playwright suites and release criteria',
    'Agent tracing and Workers observability logs',
  ],
  [
    'Mastra',
    'https://mastra.ai/docs/agents/human-in-the-loop',
    'Agent application framework & cloud/serverless deploy',
    'Custom SaaS billing, credit buckets & margin tracking',
    'Manual SEO/GEO schema parity & lifecycle email wiring',
    'Scorers for agent and workflow outputs',
    'Trace agent and workflow spans',
  ],
  [
    'Trigger.dev',
    'https://trigger.dev/docs/ai/evals',
    'Background task worker orchestration',
    'Pair with separate web framework & billing database',
    'Not a web/SSR or GEO acquisition runtime',
    'Build evaluation runs as background tasks',
    'Inspect task runs, queues and traces',
  ],
  [
    'Next.js SaaS boilerplate',
    '',
    '$45–$120+/mo typical Vercel Pro + Supabase Pro stack',
    'Basic Stripe subscription template; no FIFO Hybrid Credits',
    'Manual JSON-LD parity, AI crawler policy & GEO tracking',
    'Manual Playwright setup; QA traffic often pollutes funnels',
    'Human-only README; no JSON CLI or L1–L4 self-repair loops',
  ],
] as const

const BENCHMARK_COLUMNS = [
  'AISaaS Kit (Cloudflare Workers + D1 + R2)',
  'Traditional Boilerplate (Next.js + Vercel + Supabase/Postgres)',
  'Hand-Rolled / DIY Stack',
] as const

const BENCHMARK_ROWS = [
  [
    'Monthly infra & GEO tool cost',
    '$0–$5/mo Workers Paid + D1/R2 baseline; optional Pro Indie Cloud ($29/mo) is 70% cheaper than standalone $99–$199/mo GEO trackers.',
    '$45–$120+/mo infra baseline (Vercel Pro + Supabase Pro + queues) plus $99+/mo if adding external GEO & analytics tools.',
    '$5–$25/mo raw cloud spend, offset by weeks of bespoke billing, credit ledger, email and QA plumbing.',
  ],
  [
    'Edge cold start & global latency',
    'V8 isolates (<10ms cold start) across 300+ Cloudflare PoPs; zero-JS-first-paint React 19 SSR + Hono edge responses.',
    'Regional serverless Node functions (200–800ms cold starts) plus round-trips to a single-region Postgres instance.',
    'Fast if hand-tuned on Workers, but static SSR prerendering, custom-domain CSP and caching require manual maintenance.',
  ],
  [
    'Stripe, Paddle & Hybrid Credits FinOps',
    'Managed Stripe + Paddle checkout/portal/webhooks, Email Magic Link/OTP + Google OAuth, ?via= affiliates & D1 Hybrid Credits (reserve/commit/release + 14d introCredits).',
    'Usually Stripe-only flat tiers; Merchant-of-Record tax (Paddle), FIFO expiring vs. permanent credit packs and refund clawbacks are DIY.',
    'High risk of concurrent credit oversell, refund abuse during the first 14 days, or top-up packs cannibalizing subscription MRR.',
  ],
  [
    '2026 AI Search / GEO & Opportunity Wiki',
    'Zero-install `npx aisaaskit qa seo --url <url>`, 15+ SSR/JSON-LD/llms.txt guards, Karpathy Opportunity Wiki (`wiki`), `seo-matrix`, `geo-evolve` & IndexNow.',
    'SSR supported, but AnswerCard extraction, visible <details> ↔ FAQPage JSON-LD parity and AI crawler policies are manual.',
    'No automated GEO readiness audit, keyword anti-cannibalization clustering or multi-LLM citation tracking.',
  ],
  [
    'Lifecycle email & citation outreach',
    'Built-in `@aisaaskit/kit/email` (RFC 8058 one-click unsubscribe, CAN-SPAM templates, 4 drips) + Vault Gmail/Resend CLI (`mail`, `growth email/outreach`).',
    'Basic transactional auth email only; RFC 8058 bulk-sender headers, 4-stage lifecycle drips and outreach ledgers are separate SaaS bills.',
    'Custom HMAC unsubscribe tokens and cron deduplication tables built from scratch per project.',
  ],
  [
    'AI cost guardrails & microVM sandboxes',
    'Per-run `maxCostUsd` & `maxSteps`, 60s dynamic routing, Protocol v2 tool approvals, lazy E2B/Cloudflare Containers with per-second billing.',
    'Raw LLM SDK calls without per-tenant margin ceilings, resumable approval streams or microVM sandbox cost attribution.',
    'Ad-hoc token counting and DIY container isolation vulnerable to runaway agent loops.',
  ],
  [
    '24/7 Playwright QA & billing verification',
    'Built-in `qa walkthrough --browser` (1280px + 390px with `?utm_source=qa` isolation), Miniflare `qa billing`, `qa pricing-parity` & AppGraph diffs.',
    'Manual Playwright config; synthetic QA runs routinely skew GA4/PostHog conversion rates.',
    'Fragmented scripts without contract diffing, automated Axe WCAG AA checks or R2 screenshot evidence.',
  ],
  [
    '4-layer unit economics & 14 agent skills',
    'Same-origin `/e` funnels + 4-layer margin ledger (LLM + sandbox + edge vs. Stripe/Paddle revenue) + 14 unified `aisaaskit-*` & `wf-*` skills.',
    'Product analytics disconnected from OpenAI/Anthropic token bills and Stripe/Paddle net payouts.',
    'Manual CSV exports and unstandardized repo prompts that cause coding-agent drift.',
  ],
] as const

export function Comparison() {
  return (
    <>
      <section className="section compare benchmark" id="architecture-benchmark">
        <div className="eyebrow">Unit economics &amp; stack benchmark</div>
        <h2>Why overseas AI SaaS builders switch to Cloudflare Workers + AISaaS Kit</h2>
        <p className="intro">
          Short answer: running on Cloudflare Workers, D1 and R2 with AISaaS Kit
          drops fixed monthly infrastructure from $45–$120+/mo to $0–$5/mo, protects
          gross margins with Hybrid Credits FinOps and per-run AI spend caps, and
          replaces 5+ disconnected SaaS subscriptions with built-in Stripe/Paddle
          commerce, RFC 8058 lifecycle email, 15-rule GEO SSR and 24/7 Playwright QA.
        </p>
        <table>
          <caption>
            Engineering and commercial benchmark comparing AISaaS Kit (v{version}) on
            Cloudflare Workers + D1 against traditional Next.js/Vercel/Supabase
            boilerplates and hand-rolled stacks (2026 baseline pricing).
          </caption>
          <thead>
            <tr>
              <th scope="col">Dimension</th>
              {BENCHMARK_COLUMNS.map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BENCHMARK_ROWS.map(([dimension, ...cells]) => (
              <tr key={dimension}>
                <th scope="row">{dimension}</th>
                {cells.map((cell, i) => (
                  <td key={BENCHMARK_COLUMNS[i]}>
                    <span aria-hidden="true">{BENCHMARK_COLUMNS[i]}</span>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="section compare">
        <div className="eyebrow">Ecosystem comparison</div>
        <h2>How AISaaS Kit compares across the lifecycle</h2>
        <p className="intro">
          Agent SDKs handle tool loops; traditional SaaS starters handle basic CRUD
          and Stripe checkout. AISaaS Kit unifies edge runtime, Hybrid Credits
          FinOps, 2026 GEO acquisition, Playwright verification and autonomous
          coding-agent operations in one MIT open-core contract.
        </p>
        <table>
          <caption>
            Lifecycle coverage by platform category. Integrations and custom modules
            vary by project.
          </caption>
          <thead>
            <tr>
              <th scope="col">Platform</th>
              {COLUMNS.map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TOOLS.map(([name, url, ...cells]) => (
              <tr key={name}>
                <th scope="row">{url ? <a href={url}>{name}</a> : name}</th>
                {cells.map((cell, i) => (
                  <td key={COLUMNS[i]}>
                    <span aria-hidden="true">{COLUMNS[i]}</span>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sources">
          Reference guides ·{' '}
          <a href="https://developers.cloudflare.com/agents/tools/sandbox/">
            Cloudflare Sandbox
          </a>{' '}
          · <a href="https://mastra.ai/docs/evals/overview">Mastra evals</a> ·{' '}
          <a href="https://trigger.dev/product/human-in-the-loop">
            Trigger.dev approvals
          </a>
        </p>
      </section>
      <section className="section" id="showcase">
        <div className="eyebrow">Production showcase · Live profitable closed loops</div>
        <h2>Shipped &amp; autonomously operated on AISaaS Kit</h2>
        <p className="intro">
          Live revenue-generating properties running continuous Playwright browser
          QA, Hybrid Credits &amp; commerce gates, and single-variable GEO/conversion
          experiments under AISaaS Console telemetry.
        </p>
        <div className="showcase-grid">
          <a
            className="showcase-card"
            href="https://anglecue.app"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="showcase-shot">
              <div className="browser-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <b>anglecue.app</b>
              </div>
              <ResponsivePicture
                src="/img/showcase-anglecue.webp"
                webpSrc="/img/showcase-anglecue.webp"
                width={1280}
                height={720}
                alt="Live homepage screenshot of AngleCue TikTok Shop buyer questions and transcript insight SaaS"
              />
            </div>
            <div className="showcase-body">
              <div className="kicker">
                LIVE · Tool-First + Hosted MCP + Hybrid Credits <span>↗</span>
              </div>
              <h3>AngleCue</h3>
              <p>
                Video and transcript buyer-intent SaaS on Cloudflare Workers + D1
                with a public <code>/mcp</code> endpoint, QA-isolated{' '}
                <code>/e</code> funnels and bounded conversion experiments lifting
                activation and Pro upgrades.
              </p>
            </div>
          </a>
          <a
            className="showcase-card"
            href="https://dtcshield.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="showcase-shot">
              <div className="browser-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <b>dtcshield.com</b>
              </div>
              <ResponsivePicture
                src="/img/showcase-dtcshield.webp"
                webpSrc="/img/showcase-dtcshield.webp"
                width={1280}
                height={720}
                alt="Live homepage screenshot of DTCShield Meta Health & Wellness and FDA compliance scanner"
              />
            </div>
            <div className="showcase-body">
              <div className="kicker">
                LIVE · AI Compliance SaaS + 2026 GEO Matrix <span>↗</span>
              </div>
              <h3>DTCShield</h3>
              <p>
                DTC e-commerce compliance scanner on Workers + D1 running Hybrid
                Credits FinOps, RFC 8058 lifecycle drips, 15-rule GEO SSR guards,
                automated IndexNow pushes and daily desktop/mobile Chromium patrols.
              </p>
            </div>
          </a>
          <a
            className="showcase-card"
            href="https://chaoschemy.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            <div className="showcase-shot">
              <div className="browser-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <b>chaoschemy.com</b>
              </div>
              <ResponsivePicture
                src="/img/showcase-chaoschemy.webp"
                webpSrc="/img/showcase-chaoschemy.webp"
                width={1280}
                height={720}
                alt="Live homepage screenshot of Chaoschemy HTML5 puzzle game portal"
              />
            </div>
            <div className="showcase-body">
              <div className="kicker">
                LIVE · Game Portal Template + 4-Layer Economics <span>↗</span>
              </div>
              <h3>Chaoschemy</h3>
              <p>
                HTML5 game portal shipped on the <code>game-portal</code> template,
                pairing L2 asset budget and gameplay walkthrough gates with mobile
                retention experiments and 4-layer unit-economics tracking.
              </p>
            </div>
          </a>
          <a className="showcase-card" href="/pricing">
            <div className="showcase-shot">
              <div className="browser-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <b>aisaaskit.app</b>
              </div>
              <ResponsivePicture
                src="/img/showcase-aisaaskit.webp"
                webpSrc="/img/showcase-aisaaskit.webp"
                width={1280}
                height={720}
                alt="Live homepage screenshot of AISaaS Kit developer site"
              />
            </div>
            <div className="showcase-body">
              <div className="kicker">
                LIVE · v{version} Dogfood / React 19 SSR + MCP <span>↗</span>
              </div>
              <h3>This developer portal</h3>
              <p>
                Prerendered React 19 + Vite 6 + Tailwind v4 + Hono Worker serving
                static SSR HTML, managed <code>/e</code> telemetry, Hosted{' '}
                <code>/mcp</code>, custom-domain Web Analytics CSP and 23/23 passing{' '}
                <code>qa seo</code> guards.
              </p>
            </div>
          </a>
        </div>
      </section>
    </>
  )
}
