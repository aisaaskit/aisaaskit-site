import React from 'react'
import { version } from '../data/landing.js'
import { ResponsivePicture } from './ResponsivePicture.js'

const BENCHMARK_COLUMNS = [
  'AISaaS Kit (Cloudflare Workers + D1 + R2)',
  'Traditional Boilerplate (Next.js + Vercel + Supabase/Postgres)',
  'Hand-Rolled / DIY Stack',
] as const

const BENCHMARK_ROWS = [
  [
    'Monthly infra & ops cost',
    '$0–$5/mo Workers Paid + D1/R2 baseline; MIT CLI (qa seo & local Playwright QA) is $0 forever; optional Console Pro Indie ($29/mo) adds 1P funnels, 4-layer FinOps & Rubric v5 SEO/GEO patrols.',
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
    'Multi-driver commerce & Hybrid Credits FinOps',
    'Managed Stripe, Paddle, Polar.sh & Creem checkout/portal/webhooks, Email Magic Link/OTP + Google & GitHub OAuth, ?via= affiliates & D1 Hybrid Credits (reserve/commit/release + 14d introCredits).',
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
    'Local CLI & BYO Runner Playwright QA',
    'Built-in `qa walkthrough --browser` ($0 forever locally, 1280px + 390px with `?utm_source=qa` isolation), BYO Runner dispatch (`@aisaaskit/plugin-patrol`), Miniflare `qa billing`, `qa pricing-parity` & AppGraph diffs.',
    'Manual Playwright config; synthetic QA runs routinely skew GA4/PostHog conversion rates.',
    'Fragmented scripts without contract diffing, automated Axe WCAG AA checks or R2 screenshot evidence.',
  ],
  [
    '4-layer unit economics & 14 agent skills',
    'Same-origin `/e` funnels + 4-layer margin ledger (LLM + sandbox + edge vs. Stripe/Paddle/Polar.sh/Creem revenue) + 14 pure `aisaaskit-*` skills across L0–L2.',
    'Product analytics disconnected from OpenAI/Anthropic token bills and payment provider net payouts.',
    'Manual CSV exports and unstandardized repo prompts that cause coding-agent drift.',
  ],
] as const

export function renderInlineCode(text: string): React.ReactNode {
  if (!text.includes('`')) return text
  const parts = text.split(/(`[^`]+`)/g)
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') && part.length > 2 ? (
      <code key={idx}>{part.slice(1, -1)}</code>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  )
}

const ECOSYSTEM_PROPERTIES = [
  {
    domain: 'listvaro.com',
    name: 'Listvaro',
    href: 'https://listvaro.com',
    description:
      'Fast browser-native list, CSV, and data cleaning utilities running on Cloudflare Workers with zero-latency edge tools and Hosted MCP.',
  },
  {
    domain: 'challengecontract.com',
    name: 'Challenge Contract',
    href: 'https://challengecontract.com',
    description:
      'Printable accountability contracts and 30-day habit trackers with local-first privacy, zero signup wall and structured GEO templates.',
  },
  {
    domain: 'nametracingsheets.com',
    name: 'Name Tracing Sheets',
    href: 'https://nametracingsheets.com',
    description:
      'Printable custom name and cursive handwriting worksheets delivered on Cloudflare edge with instant browser print-to-PDF.',
  },
] as const

export function Comparison() {
  return (
    <>
      <section
        className="section compare benchmark"
        id="architecture-benchmark"
        data-geo-block="comparison-table"
      >
        <div className="eyebrow">Unit economics &amp; stack benchmark</div>
        <h2>Why overseas AI SaaS builders switch to Cloudflare Workers + AISaaS Kit</h2>
        <p className="intro">
          Short answer: running on Cloudflare Workers, D1 and R2 with AISaaS Kit
          drops fixed monthly infrastructure from $45–$120+/mo to $0–$5/mo, protects
          gross margins with Hybrid Credits FinOps and per-run AI spend caps, and
          replaces 5+ disconnected SaaS subscriptions with built-in
          Stripe/Paddle/Polar.sh/Creem commerce, RFC 8058 lifecycle email, 15-rule
          GEO SSR, and local CLI &amp; BYO Runner Playwright QA.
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
                    {renderInlineCode(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="section" id="showcase">
        <div className="eyebrow">Production showcase · Built with AISaaS Kit</div>
        <h2>Live production properties built on AISaaS Kit</h2>
        <p className="intro">
          Live production properties built on AISaaS Kit running Playwright browser
          QA, Hybrid Credits &amp; commerce gates, and structured SEO/GEO workflows
          under AISaaS Console telemetry.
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
                FDA/FTC/Meta health &amp; supplement compliance scanner for Shopify
                storefronts on Workers + D1 — running Hybrid Credits FinOps, RFC
                8058 drips, 15-rule GEO SSR guards and daily Chromium patrols.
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
        <div
          className="ecosystem-strip"
          aria-labelledby="built-with-ecosystem-heading"
        >
          <div className="ecosystem-strip-head">
            <div className="eyebrow" id="built-with-ecosystem-heading">
              Built with AISaaS Kit · More live properties
            </div>
            <span className="ecosystem-strip-meta">
              Cloudflare Workers · Edge SSR · Zero login wall
            </span>
          </div>
          <div className="ecosystem-grid">
            {ECOSYSTEM_PROPERTIES.map((site) => (
              <a
                key={site.href}
                href={site.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="kicker">
                  {site.domain} <span>↗</span>
                </div>
                <h3>{site.name}</h3>
                <p>{site.description}</p>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
