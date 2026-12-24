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

export function Comparison() {
  return (
    <>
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
