import React from 'react'
import { ResponsivePicture } from './ResponsivePicture.js'

const COLUMNS = [
  'Delivery',
  'Contract checks',
  'Approval & isolation',
  'Evals & canaries',
  'Operations',
] as const

const TOOLS = [
  [
    'AISaaS Kit',
    '/docs',
    'Plan-gated CLI (Cloudflare adapter today; portable runtime)',
    'AppGraph diff gates breaking changes',
    'Per-call review, E2B/CF Containers & optional bwrap runner',
    'Agent eval with canary checks & Console scorecards',
    'LoopLogs, LLM/Sandbox billing & four feedback loops',
  ],
  [
    'Cloudflare Agents SDK',
    'https://developers.cloudflare.com/agents/',
    'Workers deployment with Wrangler',
    'Define app checks in CI',
    'Tool approvals and Cloudflare Sandbox integration',
    'Choose test suites and release criteria',
    'Agent tracing and Workers logs',
  ],
  [
    'Mastra',
    'https://mastra.ai/docs/agents/human-in-the-loop',
    'Agent application build and deployment',
    'Workflow schemas and project tests',
    'Tool approval and suspend/resume',
    'Scorers for agent and workflow outputs',
    'Trace agent and workflow spans',
  ],
  [
    'Trigger.dev',
    'https://trigger.dev/docs/ai/evals',
    'Deploy background tasks',
    'Task validation and project tests',
    'Wait for an approval token',
    'Build evaluation runs as tasks',
    'Inspect task runs and traces',
  ],
  [
    'SaaS starter',
    '',
    'Template and hosting provider',
    'Project-specific CI',
    'Depends on integrations',
    'Project-defined test suite',
    'Hosting and analytics tools',
  ],
] as const

const BENCHMARK_COLUMNS = [
  'AISaaS Kit (Cloudflare Workers + D1 + R2)',
  'Traditional Boilerplate (Next.js + Vercel + Supabase/Postgres)',
  'Hand-Rolled / DIY Stack',
] as const

const BENCHMARK_ROWS = [
  [
    'Edge cold start & global latency',
    'V8 isolates (<10ms cold start) across 300+ Cloudflare PoPs; static React 19 SSR + Hono edge responses.',
    'Regional serverless Node functions (200–800ms cold starts) plus extra round-trips to a central Postgres region.',
    'Fast if hand-tuned on Workers, but caching, SSR prerendering and edge headers require manual plumbing.',
  ],
  [
    'Early-stage monthly infra cost',
    '$0–$5/mo baseline (Workers Paid $5 + generous D1 & R2 free tiers; lazySandbox avoids idle VM charges).',
    '$45–$120+/mo typical baseline (Vercel Pro $20 + Supabase Pro $25 + Redis/queues + external monitoring).',
    '$5–$25/mo raw cloud spend, offset by weeks of bespoke auth, webhook and observability maintenance.',
  ],
  [
    'First-paint SSR & SEO/GEO guardrails',
    'Build-time React 19 SSR + Hono edge meta/JSON-LD + built-in 15-rule `aisaaskit qa seo` and IndexNow CLI.',
    'Next.js SSR supported, but canonical/FAQ JSON-LD parity, AI crawler policy and GEO audits are manual.',
    'Custom SSR pipeline with no automated static SEO/GEO verification or structured schema parity checks.',
  ],
  [
    'Multi-tenant billing & auth',
    'Managed @aisaaskit/kit/commerce (Paddle & Stripe webhooks + defineEntitlements) and Better Auth/Clerk/Supabase/JWT bridges.',
    'Usually Stripe-only starter templates; Paddle Merchant-of-Record tax handling and seat entitlements are DIY.',
    'Custom webhook signature verification, idempotency tables and entitlement checks per repository.',
  ],
  [
    'AI cost guardrails & sandbox isolation',
    'Per-run maxCostUsd & maxSteps caps, 60s dynamic routing, Protocol v2 tool approvals, lazy E2B/CF Containers with per-second billing.',
    'Basic LLM SDK wrapper; no built-in per-tenant margin caps, approval pause/resume or microVM sandbox billing.',
    'Ad-hoc token counting and DIY container isolation with high risk of runaway loops or tenant escape.',
  ],
  [
    'Playwright QA & contract checks',
    'Built-in `qa walkthrough --browser` (Playwright desktop 1280px + mobile 390px + ?utm_source=qa isolation) & AppGraph diffs.',
    'Manual Playwright config; QA sessions frequently pollute GA4/PostHog funnels without explicit filtering.',
    'Fragmented integration tests without AppGraph route/API contract diffing or automated visual regression.',
  ],
  [
    'AI unit economics & funnel telemetry',
    'Same-origin /e conversion funnels + 4-layer unit economics (LLM + sandbox vs. revenue) + negative-margin alerts in Console.',
    'Third-party analytics (PostHog/GA4) disconnected from OpenAI/Anthropic bills and Stripe/Paddle net revenue.',
    'Manual SQL joins and spreadsheets across billing exports and LLM provider invoices.',
  ],
  [
    'Coding-agent ops & closed loop',
    'Progressive `schema --json`, exit codes 0..9, 14 L1–L4 Skills, Hosted /mcp and human-approved production release plans.',
    'Human-oriented README templates; no structured JSON CLI, canary eval gates or LoopLog evolution pipeline.',
    'Unstandardized repo scripts that increase coding-agent hallucination and accidental production changes.',
  ],
] as const

export function Comparison() {
  return (
    <>
      <section className="section compare benchmark" id="architecture-benchmark">
        <div className="eyebrow">Architecture &amp; cost benchmark</div>
        <h2>Cloudflare Workers + D1 vs. Traditional SaaS Boilerplates</h2>
        <p className="intro">
          Short answer: running an AI SaaS on Cloudflare Workers, D1 and R2 with
          AISaaS Kit cuts early-stage infrastructure cost from $45–$120+/mo to
          $0–$5/mo, removes serverless Node cold starts, and replaces disconnected
          glue code with built-in Paddle/Stripe billing, AI spend ceilings,
          Playwright QA and 4-layer unit economics.
        </p>
        <table>
          <caption>
            Empirical engineering benchmark comparing AISaaS Kit on Cloudflare
            Workers + D1 against traditional Next.js/Vercel/Supabase boilerplates
            and hand-rolled stacks (2026 baseline pricing).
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
        <div className="eyebrow">Choosing a stack</div>
        <h2>Why AISaaS Kit?</h2>
        <p className="intro">
          Use one CLI, portable SDK and Control Plane to discover demand, compare
          application contracts, test agent behavior, promote reviewed releases and
          close the growth loop. Compare where each stack handles review, execution
          and regression tests.
        </p>
        <table>
          <caption>
            Typical workflows by platform. A SaaS starter is a template category. Each
            row shows one approach. Integrations vary.
          </caption>
          <thead>
            <tr>
              <th scope="col">Stack</th>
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
        <div className="eyebrow">Production showcase · Live closed loops</div>
        <h2>Built &amp; continuously optimized with AISaaS Kit</h2>
        <p className="intro">
          Real production properties running continuous L1 browser QA, L2 contract
          and asset hygiene gates, and L3 single-variable SEO/conversion loops under
          AISaaS Console telemetry.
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
                LIVE · L1–L3 Loop / Tool-First + MCP <span>↗</span>
              </div>
              <h3>AngleCue</h3>
              <p>
                Video and transcript insight SaaS on the tool-first stack with a
                public MCP endpoint. First-party <code>/e</code> funnel trails,
                QA-isolated walkthroughs and bounded conversion experiments
                continuously tighten tool activation and trial-to-Pro upgrades.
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
                LIVE · L1–L3 Loop / AI Compliance SaaS <span>↗</span>
              </div>
              <h3>DTCShield</h3>
              <p>
                DTC e-commerce compliance SaaS backed by portable edge adapters and
                D1. Runs 15 static SEO/GEO guards, automated IndexNow pushes,
                continuous mobile/desktop Chromium checks and single-variable scan
                activation experiments.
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
                LIVE · L2–L3 Loop / Game Portal <span>↗</span>
              </div>
              <h3>Chaoschemy</h3>
              <p>
                HTML5 game portal shipped on the game-portal template. Pairs L2 asset
                budget and gameplay walkthrough gates with mobile above-the-fold
                retention experiments and 4-layer unit-economics tracking.
              </p>
            </div>
          </a>
          <a className="showcase-card" href="/docs/growth#evolution">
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
                LIVE · L1–L4 Dogfood / React 19 + MCP <span>↗</span>
              </div>
              <h3>This developer site</h3>
              <p>
                Built on the unified React 19 + Vite + Hono SDK stack with
                prerendered SSR HTML, managed <code>/e</code> tracking, Hosted{' '}
                <code>/mcp</code>, strict same-origin CSP, HSTS and headless
                Chromium screenshot verification.
              </p>
            </div>
          </a>
        </div>
      </section>
    </>
  )
}
