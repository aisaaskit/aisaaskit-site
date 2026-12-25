import React, { useState } from 'react'
import { createCmd, install } from '../../../shared/builder.js'
import { AnswerCard } from '../components/AnswerCard.js'
import { CliDemo } from '../components/CliDemo.js'
import { Code } from '../components/Code.js'
import { Comparison } from '../components/Comparison.js'
import { ComparisonTable } from '../components/ComparisonTable.js'
import { FaqAccordion } from '../components/FaqAccordion.js'
import { Layout } from '../components/Layout.js'
import { LoopShowcase } from '../components/LoopShowcase.js'
import { RelatedLinks } from '../components/RelatedLinks.js'
import { ResponsivePicture } from '../components/ResponsivePicture.js'
import { TurnDemo } from '../components/TurnDemo.js'
import { examples } from '../data/examples.js'
import { faq, links, packages } from '../data/landing.js'
import { trackSiteEvent } from '../lib/tracker.js'

const agentSetup = `${install}
aisaaskit skill install --global --agent claude
aisaaskit mcp config --client claude`

const agentPrompt =
  'Read https://aisaaskit.app/SKILL.md and use aisaaskit to build an AI SaaS app with an approval-gated agent copilot, verify contracts, run evals, and walk through sandbox.'

const synergy = [
  [
    'CLI · aisaaskit',
    'Execution hands',
    'Structured JSON envelopes, exit codes 0..9, AppGraph contract diffs, plan-gated deploy and headless browser QA.',
    '/docs/cli',
  ],
  [
    'SDK · @aisaaskit/kit',
    'Portable runtime & UI',
    'Web-Standard handlers, D1/PG/MySQL/R2/S3 adapters, dynamic AI router & capabilities, Protocol v2 Agent, Hosted MCP, /e tracking and React 19 + Tailwind v4 UI.',
    '/docs/kit',
  ],
  [
    'Skills · 14 SOPs',
    'Domain playbook',
    'L1–L4 workflows teaching Claude Code, Codex, Cursor and Antigravity when to discover, verify, audit, experiment, distribute and evolve.',
    '/docs/workflows',
  ],
  [
    'AISaaS Console',
    'Live eyes & ledger',
    'console.aisaaskit.app Vite + React 19 SPA for multi-tenant Workspaces, 20-permission RBAC, /ai Model Gateways, Skills/MCP/Sandbox Registry, Agent Eval scorecards, Golden Cases and LLM/Sandbox economics.',
    'https://console.aisaaskit.app',
  ],
] as const

const loopStages = [
  ['01', 'Discover', 'Demand, SERP & domains', '/docs/cli#discover'],
  ['02', 'Build', 'Portable SDK & Agent', '/docs/kit'],
  ['03', 'Deploy & QA', 'Plans & browser walks', '/docs/agent'],
  ['04', 'Self-Repair', 'Evals & LoopLogs', '/docs/evals'],
  ['05', 'Growth', '8D diagnose & experiments', '/docs/growth'],
  ['06', 'Distribute', 'SEO, IndexNow & channels', '/docs/growth#distribution'],
  ['07', 'L4 Evolve', 'Blind replay → Skills', '/docs/growth#evolution'],
] as const

const features = [
  [
    '01',
    'Discover before building',
    'Validate demand before project init with discover brief, Google Autocomplete expansion, SERP composition probes, HN/GitHub/Reddit pain mining, competitor spy and RDAP domain checks.',
    '/docs/cli#discover',
    'aisaaskit discover · aisaaskit-site-discovery',
  ],
  [
    '02',
    'Scaffold & portable runtime',
    'Scaffold React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn + Hono apps (tool-first, --minimal, game-portal). Compose portable Web-Standard handlers, SQL adapters (D1, Node SQLite, PostgreSQL, MySQL), tenant-isolated R2/S3 storage, Hosted MCP, /e tracking, zero-flash AuthProvider, Worker edge SEO/GEO injection and @aisaaskit/extractors.',
    '/docs/kit',
    'create-aisaaskit · @aisaaskit/kit · extractors',
  ],
  [
    '03',
    'Agent Protocol v2, dynamic capabilities & sandbox billing',
    'Stream resumable SSE (id:<runId>:<seq>, Last-Event-ID, cancel), Human-in-the-Loop approvals, binary-safe WorkspaceFS (R2 + SQL), native React AgentChat.tsx, E2B & Cloudflare Containers adapters with lazySandbox lifecycle, 60s dynamic capabilities hot-reload (Skills/MCP/Sandbox policy) and per-second compute billing.',
    '/docs/agent',
    '@aisaaskit/kit/agent · ai capabilities & sandbox',
  ],
  [
    '04',
    'Contracts, MCP & browser QA',
    'Diff AppGraph contracts and pairwise env diff --from/--to, probe Hosted MCP endpoints with qa mcp, run qa smoke --sitemap across every published URL, enforce 15 static SEO/GEO guards and walk desktop + mobile routes in headless Chromium.',
    '/docs/cli',
    'env diff · qa mcp · qa smoke --sitemap',
  ],
  [
    '05',
    'Agent evals, canary gates & Golden Cases',
    'Run deterministic assertions and LLM judges in isolated processes, verify judges catch deliberately broken canary cases, push scorecards & R2 JSON traces to Console /quality, harvest redacted failed sessions into Golden Cases and export accepted NDJSON datasets.',
    '/docs/evals',
    'aisaaskit ai eval · Console /quality',
  ],
  [
    '06',
    'AISaaS Console, routing & unit economics',
    'Sign in via dynamic OAuth (revocable per-device aisaas_usr_ tokens) to console.aisaaskit.app for multi-tenant Workspaces, 20-permission RBAC, /ai Model Gateways & Capabilities Registry, /economics LLM vs. Sandbox cost splits, R2 artifacts and LoopLogs.',
    'https://console.aisaaskit.app',
    'console.aisaaskit.app · /ai & /economics',
  ],
  [
    '07',
    'Growth, Distribution & L1–L4 evolution',
    'Run multi-site growth audit, 8-dimension growth diagnose, 4-layer economics, observation-window experiments, growth distribution sync-prs, growth promote & IndexNow attribution, ops ticket/memory triage and L4 blind-replay evolution across 14 official Skills, MCP, @aisaaskit/plugin-game and @aisaaskit/plugin-ml.',
    '/docs/growth',
    'growth · sync-prs · ops · 14 skills',
  ],
] as const

function CopyButton({ text, ariaLabel, trackLabel }: { text: string; ariaLabel?: string; trackLabel: string }) {
  const [label, setLabel] = useState<'Copy' | 'Copied'>('Copy')
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setLabel('Copied')
      trackSiteEvent('export_copied', { label: trackLabel })
      window.setTimeout(() => setLabel('Copy'), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }
  return (
    <button type="button" data-copy="" aria-label={ariaLabel} onClick={() => void handleCopy()}>
      {label}
    </button>
  )
}

export function HomePage() {
  const [audienceTab, setAudienceTab] = useState(0)
  const [exampleTab, setExampleTab] = useState(0)
  const [cliRestart, setCliRestart] = useState(0)

  return (
    <Layout>
      <div className="wrap">
        <section className="hero">
          <div className="lead">
            <a className="release" href="#architecture">
              <span>L1–L4 Closed Loop</span> See how releases self-optimize <b>↓</b>
            </a>
            <h1>
              Build AI SaaS
              <br />
              at the <em>edge.</em>
            </h1>
            <p>
              A coding-agent-first TypeScript SDK, CLI and Control Plane for
              Cloudflare Workers, D1 and R2 — combining Paddle/Stripe billing, AI
              cost guardrails, 15-rule SEO/GEO audits, Playwright walkthroughs and
              L1–L4 closed-loop evolution.
            </p>
            <div className="actions">
              <a className="button blue" href="/docs">
                Quickstart <span>→</span>
              </a>
              <a className="button" href="/docs/workflows">
                Agent workflows
              </a>
              <a
                href="#cli-demo"
                className="watch-cli"
                onClick={() => setCliRestart((n) => n + 1)}
              >
                <span aria-hidden="true">▶</span> Watch CLI demo
              </a>
            </div>
            <div data-switch="" className="audience">
              <div className="choices" role="group" aria-label="Quickstart mode">
                {(['For Coding Agents', 'Install CLI', 'Create App'] as const).map((tab, i) => (
                  <button
                    key={tab}
                    type="button"
                    data-choice=""
                    aria-pressed={audienceTab === i}
                    onClick={() => setAudienceTab(i)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="agent-panel" data-panel="" hidden={audienceTab !== 0}>
                <div className="install">
                  <span aria-hidden="true">01</span>
                  <pre tabIndex={0}>
                    <code>{agentSetup}</code>
                  </pre>
                  <CopyButton
                    text={agentSetup}
                    ariaLabel="Copy coding agent setup commands"
                    trackLabel="hero_agent_setup"
                  />
                </div>
                <div className="install">
                  <span aria-hidden="true">02</span>
                  <code>{agentPrompt}</code>
                  <CopyButton
                    text={agentPrompt}
                    ariaLabel="Copy coding agent starter prompt"
                    trackLabel="hero_agent_prompt"
                  />
                </div>
                <p className="agent-note">
                  Swap <code>claude</code> for <code>codex</code>,{' '}
                  <code>cursor</code> or <code>all</code> ·{' '}
                  <a href="/docs/workflows">7 prompt recipes →</a>
                </p>
              </div>
              <div className="install" data-panel="" hidden={audienceTab !== 1}>
                <span aria-hidden="true">$</span>
                <code>
                  {install.split(' ').map((word, i) => (
                    <React.Fragment key={`${word}-${i}`}>
                      {i ? ' ' : ''}
                      <span>{word}</span>
                    </React.Fragment>
                  ))}
                </code>
                <CopyButton
                  text={install}
                  ariaLabel="Copy install command"
                  trackLabel="hero_install"
                />
              </div>
              <div className="install" data-panel="" hidden={audienceTab !== 2}>
                <span aria-hidden="true">$</span>
                <code>
                  {createCmd.split(' ').map((word, i) => (
                    <React.Fragment key={`${word}-${i}`}>
                      {i ? ' ' : ''}
                      <span>{word}</span>
                    </React.Fragment>
                  ))}
                </code>
                <CopyButton
                  text={createCmd}
                  ariaLabel="Copy scaffold command"
                  trackLabel="hero_create"
                />
              </div>
            </div>
          </div>
          <div className="art">
            <ResponsivePicture
              src="/stack.webp"
              webpSrc="/stack.webp"
              width={1060}
              height={1060}
              priority
              alt="Exploded view of three stacked computing layers"
            />
            <a href="/docs/agent" className="pin p1">
              Agent
            </a>
            <a href="/docs/kit" className="pin p2">
              Runtime
            </a>
            <a href="#architecture" className="pin p3">
              Closed Loop
            </a>
          </div>
        </section>

        <section className="section capsule-wrap" aria-label="Quick summary">
          <AnswerCard
            id="short-answer-heading"
            variant="capsule"
            eyebrow="Entity definition · v0.3.30"
            heading="What is AISaaS Kit?"
            leadLabel="Short answer:"
            summary="AISaaS Kit is a coding-agent-first TypeScript AI SaaS framework composed of @aisaaskit/core (schemas and 0..9 exit codes), @aisaaskit/kit (portable Web-Standard runtime and React 19 + Hono UI), the aisaaskit CLI and the console.aisaaskit.app Control Plane. It ships natively to Cloudflare Workers, D1 and R2 with sub-50ms global edge latency and a $0–$5/mo early-stage infra baseline, while bundling multi-tenant Auth, Paddle/Stripe billing, per-run AI cost guardrails, first-party /e funnels and autonomous SEO/GEO + Playwright QA loops."
            highlights={[
              'Edge stack & portability: Cloudflare Workers (<10ms V8 cold start), D1 SQL and R2 object storage out of the box, plus swappable Node SQLite, PostgreSQL, MySQL and S3 adapters.',
              'Multi-tenant billing & AI cost guardrails: Managed Paddle & Stripe webhooks with defineEntitlements quotas, dynamic multi-gateway AI routing, per-run maxCostUsd/maxSteps ceilings and per-second E2B/Cloudflare Containers sandbox billing.',
              'Built-in SEO/GEO & Playwright CLI: 15 static SEO/GEO guards (aisaaskit qa seo), sitemap smoke checks (qa smoke --sitemap), Hosted MCP verification (qa mcp) and headless Playwright desktop/mobile walkthroughs (qa walkthrough --browser) with ?utm_source=qa isolation.',
              '4-layer AI unit economics & closed-loop ops: First-party /e conversion funnels, LLM + sandbox compute vs. revenue attribution, negative-margin subscriber alerts and L1–L4 LoopLog self-evolution.',
            ]}
          />
        </section>

        <section className="section synergy-wrap" aria-labelledby="synergy-heading">
          <div className="eyebrow">Four-layer synergy</div>
          <div className="section-head">
            <h2 id="synergy-heading">Skills × CLI × SDK × Control Plane</h2>
            <a href="/docs/workflows">How agents use the stack →</a>
          </div>
          <div className="synergy">
            {synergy.map(([layer, role, copy, href]) => (
              <a key={layer} href={href}>
                <div className="kicker">
                  {layer}
                  <span>↗</span>
                </div>
                <h3>{role}</h3>
                <p>{copy}</p>
              </a>
            ))}
          </div>
        </section>

        <TurnDemo />
        <CliDemo restartSignal={cliRestart} />

        <section className="section">
          <div className="eyebrow">Capabilities · 7 lifecycle stages</div>
          <div className="section-head">
            <h2>From discovery to self-evolution</h2>
            <a href="/docs/growth">Growth &amp; L4 loops →</a>
          </div>
          <div className="visual-grid">
            <a className="visual-card" href="/docs/agent">
              <div className="art-frame">
                <ResponsivePicture
                  src="/img/agent-sandbox.webp"
                  webpSrc="/img/agent-sandbox.webp"
                  width={1280}
                  height={720}
                  alt="Isometric illustration of an AI processor routed through a mechanical approval shield gate into an air-gapped Linux sandbox container"
                />
              </div>
              <div className="visual-card-body">
                <div className="kicker">
                  Protocol v2 · Sandbox <span>↗</span>
                </div>
                <h3>Approval-gated agent &amp; microVM isolation</h3>
                <p>
                  Pause sensitive tool calls for human review and execute untrusted
                  shell tasks in E2B Firecracker, Cloudflare Containers or Linux bwrap
                  with per-second compute billing.
                </p>
              </div>
            </a>
            <a className="visual-card" href="/docs/kit">
              <div className="art-frame">
                <ResponsivePicture
                  src="/img/portable-runtime.webp"
                  webpSrc="/img/portable-runtime.webp"
                  width={1280}
                  height={720}
                  alt="Isometric illustration of a Web-Standard motherboard with hot-swappable SQL, storage, AI router and identity cartridges"
                />
              </div>
              <div className="visual-card-body">
                <div className="kicker">
                  @aisaaskit/kit · Portable <span>↗</span>
                </div>
                <h3>Swappable SQL, storage, MCP &amp; AI routing</h3>
                <p>
                  Plug Cloudflare D1, Node SQLite, PostgreSQL, MySQL, R2/S3, Hosted
                  MCP and multi-gateway AI routing into one Web-Standard contract.
                </p>
              </div>
            </a>
            <a className="visual-card" href="/docs/evals">
              <div className="art-frame">
                <ResponsivePicture
                  src="/img/evals-canary.webp"
                  webpSrc="/img/evals-canary.webp"
                  width={1280}
                  height={720}
                  alt="Isometric illustration of an optical judge scanner inspecting data cubes and deflecting a fractured canary cube"
                />
              </div>
              <div className="visual-card-body">
                <div className="kicker">
                  Canary Evals · Golden Cases <span>↗</span>
                </div>
                <h3>Self-verifying judges &amp; Console scorecards</h3>
                <p>
                  Ensure LLM judges reject deliberate canary defects, review R2 JSON
                  traces &amp; Golden Cases in Console /quality and verify desktop +
                  mobile journeys in Chromium.
                </p>
              </div>
            </a>
            <a className="visual-card" href="/docs/workflows">
              <div className="art-frame">
                <ResponsivePicture
                  src="/img/agent-workflows.webp"
                  webpSrc="/img/agent-workflows.webp"
                  width={1280}
                  height={720}
                  alt="Isometric illustration of modular skill cards slotting into a central CLI console connected to a scanned release capsule"
                />
              </div>
              <div className="visual-card-body">
                <div className="kicker">
                  14 Official Skills · MCP <span>↗</span>
                </div>
                <h3>Coding-agent playbooks &amp; guardrails</h3>
                <p>
                  Equip Claude Code, Codex, Cursor or Antigravity with L1–L4
                  workflows, progressive schema discovery and explicit release gates.
                </p>
              </div>
            </a>
          </div>
          <div className="matrix">
            {features.map(([num, name, copy, url, pkg]) => (
              <a key={num} href={url}>
                <div className="kicker">
                  {num} / {pkg}
                  <span>↗</span>
                </div>
                <h3>{name}</h3>
                <p>{copy}</p>
              </a>
            ))}
          </div>
        </section>

        <section className="section" data-switch="">
          <div className="eyebrow">CLI &amp; TypeScript SDK</div>
          <h2>Start with a command — or wire the SDK directly</h2>
          <div className="choices">
            {examples.map(([name], i) => (
              <button
                key={name}
                type="button"
                data-choice=""
                aria-pressed={exampleTab === i}
                onClick={() => setExampleTab(i)}
              >
                {name}
              </button>
            ))}
          </div>
          {examples.map(([name, cmd, note], i) => (
            <div key={name} data-panel="" hidden={exampleTab !== i}>
              <Code code={cmd} />
              <p>{note}</p>
            </div>
          ))}
        </section>

        <section className="section" id="architecture">
          <div className="eyebrow">Closed-loop architecture</div>
          <AnswerCard
            id="architecture-answer-heading"
            heading="End-to-end closed loop & portable runtime"
            summary="Every release feeds telemetry, screenshots and eval scorecards back into Control Plane LoopLogs. Cloudflare Workers is the built-in deploy adapter today; the Web-Standard runtime and adapters are portable so future targets like Vercel plug into the same contract."
          />
          <div className="art-frame home-visual">
            <ResponsivePicture
              src="/img/closed-loop.webp"
              webpSrc="/img/closed-loop.webp"
              width={1280}
              height={720}
              alt="Isometric illustration of a seven-node closed-loop hardware bus orbiting a central cobalt-blue control processor"
            />
            <p className="art-caption">
              7-stage closed loop · Discover → Build → Deploy &amp; QA → Self-Repair
              → Growth → Distribute → L4 Evolve
            </p>
          </div>
          <div className="topology">
            <div className="loop-grid" role="list" aria-label="Seven-stage closed loop">
              {loopStages.map(([num, label, detail, href]) => (
                <a key={num} className="loop-node" href={href} role="listitem">
                  <span className="loop-num">{num}</span>
                  <strong>{label}</strong>
                  <small>{detail}</small>
                </a>
              ))}
            </div>
            <div className="branches runtime-bar">
              <a className="core-branch" href="/docs/kit">
                App Runtime
                <small>Web Standards · Cloudflare adapter today, extensible to Vercel &amp; Node</small>
              </a>
              <a href="/docs/kit#storage">
                SQL &amp; Storage
                <small>D1 · Node SQLite · PG · MySQL · R2 / S3</small>
              </a>
              <a href="/docs/evals#control-plane">
                Model &amp; Capabilities Registry
                <small>Dynamic routing, Skills/MCP &amp; cost caps</small>
              </a>
              <a href="/docs/agent#runner">
                E2B · CF Containers · bwrap
                <small>Lazy microVMs &amp; per-second billing</small>
              </a>
            </div>
            <div className="return">
              ↶ &nbsp; Feeds back into the next cycle &nbsp; / &nbsp; LoopLogs &amp;
              blind replays sharpen the next build, experiment and skill version
            </div>
          </div>
          <LoopShowcase />
        </section>

        <Comparison />

        <div className="section">
          <div className="eyebrow">Ecosystem</div>
          <div className="art-frame home-visual">
            <ResponsivePicture
              src="/img/ecosystem-packages.webp"
              webpSrc="/img/ecosystem-packages.webp"
              width={1280}
              height={720}
              alt="Isometric illustration of seven modular AISaaS Kit packages connected on a precision circuit grid"
            />
            <p className="art-caption">
              Modular npm ecosystem · CLI, scaffolder, portable Kit runtime, core
              contracts, sandbox runner and extractors
            </p>
          </div>
          <ComparisonTable
            heading="Packages"
            caption="Published npm modules"
            columns={['Package', 'Version', 'Responsibility']}
            rows={packages}
          />
          <a className="more" href="/packages">
            Installation commands and all 14 skills →
          </a>
        </div>
        <div className="section">
          <FaqAccordion items={faq} />
        </div>
        <div className="section">
          <RelatedLinks
            heading="Explore the kit"
            links={[links[1], links[3], links[6]]}
          />
        </div>
      </div>
    </Layout>
  )
}
