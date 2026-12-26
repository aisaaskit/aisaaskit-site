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
import { faq, links, packages, version } from '../data/landing.js'
import { trackSiteEvent } from '../lib/tracker.js'

const wedgeCmd = 'npx aisaaskit qa seo --url https://your-app.com'

const agentSetup = `${install}
aisaaskit skill install --global --agent claude
aisaaskit mcp config --client claude
aisaaskit next --json`

const agentPrompt =
  'Read https://aisaaskit.app/SKILL.md and use aisaaskit to build an AI SaaS app with Stripe/Paddle/Polar.sh/Creem + Hybrid Credits billing, Google/GitHub OAuth, and an approval-gated agent copilot, verify contracts, run evals, and walk through sandbox.'

const WEDGE_PILLARS = [
  [
    'SSR First-Paint & Metadata',
    'Verifies zero-login-wall HTML, single <h1>, <=60-char <title>, canonical & 1200×630 OG previews.',
  ],
  [
    'AI Crawler & llms.txt Policy',
    'Checks GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot & Google-Extended access plus /llms.txt.',
  ],
  [
    'AnswerCard & JSON-LD Parity',
    'Audits extractable GEO answer capsules, semantic tables and visible <details> ↔ FAQPage JSON-LD parity.',
  ],
  [
    'Core Web Vitals & Edge Hygiene',
    'Flags missing font-display, ResponsivePicture dimensions, ResultSpacer CLS guards and template leaks.',
  ],
] as const

const synergy = [
  [
    'SDK · @aisaaskit/kit',
    'Monetize & run at $5/mo',
    'Stripe, Paddle, Polar.sh & Creem commerce, Google & GitHub OAuth, Hybrid Credits Ledger (2-phase reserve/commit/release + 14-day introCredits), RFC 8058 lifecycle email, Agent v2, Hosted MCP and D1/PG/MySQL/R2/S3 adapters.',
    '/docs/kit',
  ],
  [
    'CLI · aisaaskit',
    'Verify, audit & ship ($0)',
    '5 core S0–S5 JSON domains (discover, project, deploy, qa, growth), exit codes 0..9, 15-rule GEO audit (qa seo), Miniflare billing E2E, Wiki and unlimited local Playwright walkthroughs.',
    '/docs/cli',
  ],
  [
    'Skills · 14 SOPs',
    '3-layer agent playbooks',
    '14 pure aisaaskit-* skills across L0 entrypoints (2), L1 workflows & loops (7) and L2 specialist guards (5) for Claude Code, Codex, Cursor and Antigravity.',
    '/docs/workflows',
  ],
  [
    'Console Cloud',
    'FinOps, Funnels & Patrols',
    'console.aisaaskit.app Control Plane for 1P /e conversion funnels, 4-layer AI cost ledger with negative-margin alerts, scheduled Rubric v5 SEO/GEO patrols, BYO Runner dispatch and Encrypted Vault.',
    '/pricing',
  ],
] as const

const loopStages = [
  ['01', 'Discover', 'Wiki, SERP & domains', '/docs/cli#discover'],
  ['02', 'Build & Bill', 'Credits & 4 Billing Drivers', '/docs/kit'],
  ['03', 'Deploy & QA', 'Plans & Playwright walks', '/docs/agent'],
  ['04', 'Self-Repair', 'Canary evals & LoopLogs', '/docs/evals'],
  ['05', 'FinOps & Growth', '4-layer margin & tests', '/docs/growth'],
  ['06', 'GEO & Email', 'RFC 8058 drips & matrix', '/docs/growth#distribution'],
  ['07', 'L4 Evolve', 'Blind replay → 14 Skills', '/docs/growth#evolution'],
] as const

const features = [
  [
    '01',
    'Karpathy Opportunity Wiki & market discovery',
    'Validate demand before writing code with aisaaskit wiki (+ wiki eval Train/Holdout benchmarks), discover brief, autocomplete expansion, SERP probes, HN/GitHub/Reddit pain mining and RDAP domain checks.',
    '/docs/cli#discover',
    'aisaaskit wiki · discover · aisaaskit-site-discovery',
  ],
  [
    '02',
    'Hybrid Credits Ledger & FinOps margin governance',
    'Protect AI gross margins with @aisaaskit/kit/credits: 2-phase atomic reserve/commit/release on D1, FIFO expiring subscription grants + permanent top-up packs, 14-day refund-window introCredits, pro-rata refund clawbacks and monotonic pricing-ladder gates.',
    '/docs/kit#credits',
    '@aisaaskit/kit/credits · qa billing',
  ],
  [
    '03',
    'Multi-driver Stripe, Paddle, Polar.sh & Creem SDK + OAuth',
    'Mount @aisaaskit/kit/commerce adapters to connect your own Stripe, Paddle, Polar.sh or Creem merchant account, Email Magic Link/OTP + Google & GitHub OAuth sign-in, Better Auth/Clerk/Supabase bridges and ?via= affiliate attribution.',
    '/docs/kit#commerce',
    '@aisaaskit/kit/commerce · ?via= affiliates',
  ],
  [
    '04',
    'Lifecycle Email Engine & GEO citation outreach',
    'Convert and retain users via @aisaaskit/kit/email (RFC 8058 one-click unsubscribe, CAN-SPAM templates and 4 lifecycle drip sequences) paired with zero-secret Console Vault Gmail CLI (aisaaskit mail, growth email, growth outreach).',
    '/docs/kit#email',
    '@aisaaskit/kit/email · mail · growth outreach',
  ],
  [
    '05',
    '15-rule 2026 GEO SSR & local Playwright QA CLI',
    'Ship zero-JS-first-paint React 19 + Vite 6 + Tailwind v4 + Hono SSR pages, audit any URL with npx aisaaskit qa seo, expand non-cannibalizing keywords (growth keyword-expand, seo-matrix, geo-evolve) and run ?utm_source=qa isolated Chromium walkthroughs locally or via BYO Runner.',
    '/docs/growth#geo-matrix',
    'qa seo · seo-matrix · geo-evolve · Playwright',
  ],
  [
    '06',
    'Approval-gated agents, Hosted MCP & microVM sandboxes',
    'Stream resumable Protocol v2 SSE (<AgentChat />), pause high-risk tools for human review, expose Streamable HTTP /mcp endpoints and run untrusted shell tasks in lazy E2B Firecracker or Cloudflare Containers with per-second billing.',
    '/docs/agent',
    '@aisaaskit/kit/agent · mcp-server · sandbox',
  ],
  [
    '07',
    '4-layer AI unit economics & L1–L4 closed-loop evolution',
    'Unify LLM inference, sandbox compute, edge/distribution spend and Stripe/Paddle/Polar.sh/Creem net revenue in AISaaS Console with negative-margin alerts, statistical observation-window experiments and A4-gated blind-replay skill evolution.',
    '/docs/growth',
    'console.aisaaskit.app · 14 skills · L0–L2',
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
            <a className="release" href="/pricing">
              <span>MIT Open-Core · v{version}</span> $0 forever SDK &amp; CLI · Cloud
              from $0/mo <b>→</b>
            </a>
            <h1 className="outcome-title">
              Ship &amp; Autonomously Grow <em>Profitable AI SaaS</em> on
              Cloudflare Workers.
            </h1>
            <p>
              $5/mo edge runtime, Stripe/Paddle/Polar.sh/Creem + Hybrid Credits
              FinOps, 15-rule GEO SSR, and Playwright CLI QA — an MIT open-core
              TypeScript SDK, CLI and Control Plane built for coding agents and
              product engineers.
            </p>
            <div className="actions">
              <a className="button blue" href="/docs">
                Start Building Free <span>→</span>
              </a>
              <a className="button" href="/pricing">
                Open-Core &amp; Pricing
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
                {(
                  [
                    '10s GEO Audit',
                    'For Coding Agents',
                    'Install CLI',
                    'Create App',
                  ] as const
                ).map((tab, i) => (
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
                  <span aria-hidden="true">$</span>
                  <code>
                    {wedgeCmd.split(' ').map((word, i) => (
                      <React.Fragment key={`${word}-${i}`}>
                        {i ? ' ' : ''}
                        <span>{word}</span>
                      </React.Fragment>
                    ))}
                  </code>
                  <CopyButton
                    text={wedgeCmd}
                    ariaLabel="Copy 10-second GEO and Edge SSR audit command"
                    trackLabel="hero_geo_wedge"
                  />
                </div>
                <p className="agent-note">
                  Zero install · 10-second 2026 AI Search / GEO &amp; Edge SSR
                  Readiness Audit for any Next.js, Lovable, Bolt or Cloudflare
                  site — or <a href="/audit">run it live in the browser →</a>
                </p>
              </div>
              <div className="agent-panel" data-panel="" hidden={audienceTab !== 1}>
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
                  Equips all 14 pure <code>aisaaskit-*</code> skills (L0–L2) · Swap <code>claude</code> for{' '}
                  <code>codex</code>, <code>cursor</code>, <code>antigravity</code>{' '}
                  or <code>all</code> · <a href="/docs/workflows">7 prompt recipes →</a>
                </p>
              </div>
              <div className="install" data-panel="" hidden={audienceTab !== 2}>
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
              <div className="install" data-panel="" hidden={audienceTab !== 3}>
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
            <a href="/docs/kit#credits" className="pin p1">
              FinOps &amp; Kit
            </a>
            <a href="/docs/agent" className="pin p2">
              Agent &amp; MCP
            </a>
            <a href="#architecture" className="pin p3">
              Growth Loop
            </a>
          </div>
        </section>

        <section
          className="wedge-banner"
          id="geo-audit"
          aria-labelledby="geo-audit-heading"
        >
          <div className="wedge-main">
            <div>
              <div className="eyebrow">
                Zero-install diagnostic · Works on any live site
              </div>
              <h2 id="geo-audit-heading">
                10-second 2026 AI Search / GEO &amp; Edge SSR Readiness Audit
              </h2>
              <p>
                Already running on Next.js, Lovable, Bolt, Vercel or Cloudflare?
                Audit any public URL right from your browser or terminal — zero
                signup, zero API keys, zero repo changes — to see exactly what
                ChatGPT, Claude, Perplexity and Google AI Overviews can extract on
                first paint.
              </p>
              <div className="wedge-cta-row">
                <a className="button blue" href="/audit">
                  Launch Live Web Auditor <span>→</span>
                </a>
                <a className="button" href="/audit?url=https%3A%2F%2Fexample.com">
                  Test Sample URL
                </a>
              </div>
            </div>
            <Code
              label="Run instant 15-rule GEO & Edge SSR audit"
              code={wedgeCmd}
            />
          </div>
          <div className="wedge-pillars">
            {WEDGE_PILLARS.map(([title, desc]) => (
              <div key={title} className="wedge-pillar">
                <strong>{title}</strong>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="section capsule-wrap" aria-label="Quick summary">
          <AnswerCard
            id="short-answer-heading"
            variant="capsule"
            eyebrow={`Entity definition · v${version}`}
            heading="What is AISaaS Kit?"
            leadLabel="Short answer:"
            summary="AISaaS Kit is an MIT open-core TypeScript AI SaaS stack (@aisaaskit/core, @aisaaskit/kit, the aisaaskit CLI, @aisaaskit/plugin-patrol, 14 pure aisaaskit-* coding-agent skills across L0–L2 and console.aisaaskit.app) for shipping and growing profitable AI SaaS on Cloudflare Workers, D1 and R2 at a $0–$5/mo edge baseline. It unifies multi-driver Stripe, Paddle, Polar.sh & Creem billing, Google & GitHub OAuth, a D1-native Hybrid Credits FinOps ledger, RFC 8058 lifecycle email drips, 15-rule GEO SSR prerendering, local Playwright browser QA CLI and 4-layer AI unit economics."
            highlights={[
              '$5/mo edge runtime & full portability: Cloudflare Workers (<10ms V8 cold start), D1 SQL and R2 storage out of the box, plus swappable Node SQLite, PostgreSQL, MySQL and S3 Web-Standard adapters with zero lock-in.',
              'Multi-Driver Commerce & Hybrid Credits FinOps: Managed @aisaaskit/kit/commerce (Stripe, Paddle, Polar.sh & Creem checkout/webhooks/portal, Email Magic Link/OTP + Google & GitHub OAuth, ?via= affiliates) paired with @aisaaskit/kit/credits (2-phase reserve/commit/release, FIFO expiring grants + permanent top-ups, 14-day introCredits & anti-underpricing gates).',
              'Lifecycle Email, Opportunity Wiki & 2026 GEO SSR: @aisaaskit/kit/email RFC 8058 one-click unsubscribe + 4 CAN-SPAM drip sequences, Karpathy Opportunity Wiki (aisaaskit wiki), 15-rule GEO audits (npx aisaaskit qa seo) and autonomous geo-evolve matrices.',
              'Local CLI Playwright QA & Console Cloud FinOps: Unlimited local desktop/mobile browser walkthroughs (?utm_source=qa isolated), scheduled Rubric v5 SEO/GEO patrols, BYO Runner ticket dispatch, 4-layer AI unit economics and negative-margin alerts.',
            ]}
          />
        </section>

        <section className="section synergy-wrap" aria-labelledby="synergy-heading">
          <div className="eyebrow">Commercial &amp; engineering stack</div>
          <div className="section-head">
            <h2 id="synergy-heading">Runtime × CLI × 14 Skills × Growth Cloud</h2>
            <a href="/pricing">Compare MIT Open-Core vs. Console Cloud →</a>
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
          <div className="eyebrow">Capabilities · From niche validation to positive unit margin</div>
          <div className="section-head">
            <h2>Everything required to ship, charge &amp; compound</h2>
            <a href="/docs/kit">Explore @aisaaskit/kit modules →</a>
          </div>
          <div className="visual-grid">
            <a className="visual-card" href="/docs/kit#credits">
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
                  @aisaaskit/kit · FinOps &amp; Commerce <span>↗</span>
                </div>
                <h3>Stripe, Paddle, Polar.sh, Creem &amp; Hybrid Credits</h3>
                <p>
                  Combine recurring subscriptions, 14-day refund-window{' '}
                  <code>introCredits</code>, non-expiring top-up packs, Magic
                  Link + Google/GitHub OAuth, <code>?via=</code> affiliates and 4
                  lifecycle drips on D1, Postgres or MySQL.
                </p>
              </div>
            </a>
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
                  Protocol v2 · Sandbox &amp; MCP <span>↗</span>
                </div>
                <h3>Approval-gated agents &amp; lazy microVMs</h3>
                <p>
                  Pause sensitive tool calls for human review, host Streamable HTTP{' '}
                  <code>/mcp</code> servers and execute untrusted shell tasks in E2B
                  Firecracker or Cloudflare Containers with per-second billing.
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
                  Local Playwright QA · Canary Evals <span>↗</span>
                </div>
                <h3>Zero-pollution browser patrols &amp; billing E2E</h3>
                <p>
                  Verify desktop (1280px) &amp; mobile (390px) journeys with{' '}
                  <code>?utm_source=qa</code> isolation, run Miniflare{' '}
                  <code>qa billing</code> clawback tests and gate releases on
                  self-verifying canary judges.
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
                  14 Official Skills · L0–L2 Architecture <span>↗</span>
                </div>
                <h3>Coding-agent playbooks &amp; A4 release gates</h3>
                <p>
                  Equip Claude Code, Codex, Cursor or Antigravity with 14 pure{' '}
                  <code>aisaaskit-*</code> skills across L0/L1/L2,{' '}
                  <code>aisaaskit next</code> / <code>meta next</code> routing and
                  zero-plaintext Vault credentials.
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
          <div className="eyebrow">Progressive architecture proof · AppGraph &amp; L1–L4 Loops</div>
          <AnswerCard
            id="architecture-answer-heading"
            heading="How AppGraph contracts & L1–L4 closed loops compound quality"
            summary="Underneath the $5/mo edge runtime, AISaaS Kit models routes, funnels, capabilities and billing gates as a deterministic AppGraph. Every release feeds QA-isolated telemetry, Playwright screenshots, 4-layer margin facts and eval scorecards back into Control Plane LoopLogs so L1 repair, L2 UI/GEO/SDK guards, L3 statistical growth experiments and L4 blind-replay skill updates compound without relaxing human production approval."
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
              7-stage closed loop · Discover → Build &amp; Bill → Deploy &amp; QA →
              Self-Repair → FinOps &amp; Growth → GEO &amp; Email → L4 Evolve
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
                Edge &amp; Portable Runtime
                <small>Cloudflare Workers ($5/mo) · Node · Web Standards</small>
              </a>
              <a href="/docs/kit#credits">
                Commerce &amp; Hybrid Credits
                <small>Stripe · Paddle · D1/PG/MySQL · RFC 8058 Email</small>
              </a>
              <a href="/docs/evals#control-plane">
                Gateways, Vault &amp; Registry
                <small>Dynamic routing, Encrypted Vault &amp; cost caps</small>
              </a>
              <a href="/docs/agent#runner">
                E2B · CF Containers · bwrap
                <small>Lazy microVMs &amp; per-second compute billing</small>
              </a>
            </div>
            <div className="return">
              ↶ &nbsp; Feeds back into the next cycle &nbsp; / &nbsp; LoopLogs &amp;
              blind replays sharpen margins, GEO citations and agent skills
            </div>
          </div>
          <LoopShowcase />
        </section>

        <Comparison />

        <div className="section">
          <div className="eyebrow">MIT Open-Core Packages · v{version}</div>
          <ComparisonTable
            heading="Published MIT npm modules"
            caption="Modular TypeScript SDK, CLI and runtime adapters"
            columns={['Package', 'Version', 'Responsibility']}
            rows={packages}
          />
          <a className="more" href="/packages">
            Installation commands and all 14 skills →
          </a>
        </div>

        <section className="section obsidian-cta" aria-labelledby="obsidian-cta-heading">
          <div className="obsidian-cta-grid">
            <div>
              <div className="eyebrow">MIT Open-Core · v{version}</div>
              <h2 id="obsidian-cta-heading">
                Ship your next profitable AI SaaS on $5/mo Cloudflare Workers
              </h2>
              <p>
                Install the MIT SDK and all 14 pure <code>aisaaskit-*</code>{' '}
                coding-agent skills locally with zero lock-in, or audit any
                production URL across 15 empirical 2026 GEO &amp; Edge SSR checks
                in 10 seconds.
              </p>
              <div className="obsidian-cta-actions">
                <a className="button blue" href="/docs">
                  Start Building Free <span>→</span>
                </a>
                <a className="button obsidian-ghost" href="/audit">
                  Run 10s Live Audit
                </a>
                <a
                  className="button obsidian-ghost"
                  href="https://github.com/aisaaskit/kit"
                >
                  GitHub (MIT) ↗
                </a>
              </div>
            </div>
            <div className="obsidian-cta-code">
              <Code
                label="Zero-install audit or scaffold"
                code={`npx aisaaskit qa seo --url https://your-app.com\nnpm create aisaaskit@latest my-app`}
              />
              <p className="obsidian-sources">
                <a href="https://github.com/aisaaskit/cloudflare-saas-starter-lite">
                  cloudflare-saas-starter-lite ↗
                </a>{' '}
                ·{' '}
                <a href="https://www.npmjs.com/package/aisaaskit">
                  npm: aisaaskit ↗
                </a>{' '}
                ·{' '}
                <a href="https://www.npmjs.com/package/@aisaaskit/kit">
                  @aisaaskit/kit ↗
                </a>{' '}
                ·{' '}
                <a href="https://www.npmjs.com/package/@aisaaskit/core">
                  @aisaaskit/core ↗
                </a>{' '}
                · <a href="/packages">All packages &amp; 14 skills →</a>
              </p>
            </div>
          </div>
        </section>

        <div className="section">
          <FaqAccordion items={faq} />
        </div>
        <div className="section">
          <RelatedLinks
            heading="Explore the kit"
            links={[links[9] ?? links[0], links[3], links[6]]}
          />
        </div>
      </div>
    </Layout>
  )
}
