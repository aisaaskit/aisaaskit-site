import React from 'react'
import { EXIT_CODES } from '@aisaaskit/core/contracts'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { FaqAccordion } from '../../components/FaqAccordion.js'
import { version, type ComparisonRow, type FaqItem } from '../../data/landing.js'

const QA_CLI_TABLE: readonly ComparisonRow[] = [
  {
    metric: 'npx aisaaskit qa seo <url>',
    version: '15+ GEO rules',
    purpose:
      'Audits zero-JS SSR first paint, <=60-char titles, 1200x630 OG metadata, AnswerCard capsules, 1:1 FAQPage JSON-LD, robots.txt AI crawlers and llms.txt.',
  },
  {
    metric: 'aisaaskit qa walkthrough --browser',
    version: 'Playwright + Axe',
    purpose:
      'Runs desktop (1280px) and mobile (390px) Chromium walkthroughs, WCAG AA Axe checks and mobile overflow assertions with ?utm_source=qa isolation.',
  },
  {
    metric: 'aisaaskit qa billing --dir .',
    version: 'Miniflare D1 E2E',
    purpose:
      'Verifies 2-phase Hybrid Credits reserve/commit/release, 14-day introCredits unlocks, FIFO buckets and Stripe/Paddle/Polar.sh/Creem refund clawbacks.',
  },
  {
    metric: 'aisaaskit qa smoke --sitemap',
    version: 'Full-site HTTP',
    purpose:
      'Probes every canonical URL in sitemap.xml for HTTP 200, canonical parity, HSTS/CSP headers and zero template leakage.',
  },
  {
    metric: 'aisaaskit growth seo-matrix',
    version: 'GSC + Bing + OpenSEO',
    purpose:
      'Joins Search Console, Bing indexing, OpenSEO AI-citation probes and live HTTP checks into deduplicated GEO work orders.',
  },
]

export const DOCS_CLI_FAQ: readonly FaqItem[] = [
  {
    question:
      'How does the aisaaskit CLI combine SEO/GEO auditing with Playwright browser walkthroughs?',
    answer:
      'Install aisaaskit from npm (https://www.npmjs.com/package/aisaaskit) or run npx aisaaskit qa seo https://your-app.com with zero install for 15+ deterministic SSR/GEO rules, then run aisaaskit qa walkthrough --browser to test desktop and mobile Chromium flows with Axe accessibility and automatic ?utm_source=qa traffic isolation.',
  },
  {
    question: 'Why do all aisaaskit CLI commands use JSON output and exit codes 0..9?',
    answer:
      'Structured JSON payloads, progressive schema discovery (aisaaskit schema --json) and deterministic exit codes 0..9 let coding agents (Claude Code, Codex, Cursor, Antigravity) reliably parse pass/fail/inconclusive verdicts and stop immediately on verification or approval gates.',
  },
  {
    question: 'Can I run qa seo and qa walkthrough against the MIT starter repository?',
    answer:
      'Yes. Both npx aisaaskit qa seo and aisaaskit qa walkthrough --serve --browser work directly against apps scaffolded via npm create aisaaskit@latest or cloned from https://github.com/aisaaskit/cloudflare-saas-starter-lite.',
  },
]

const REASONS = [
  'Command completed. Read the verdict before continuing.',
  'Execution failed. Inspect the error reason.',
  'Invalid arguments or unknown command. Check the schema.',
  'A required capability is unavailable.',
  'Authentication or approval is required.',
  'The operation timed out. Check its state before retrying.',
  'Access was denied. Check the account and permissions.',
  'A verification gate failed. Resolve the failed checks.',
  'The configured budget was exceeded.',
  'The request conflicts with an existing contract.',
] as const

export function DocsCliPage() {
  return (
    <DocsLayout
      description="Discover commands across the 5 core S0–S5 pipeline domains (discover, project, deploy, qa, growth) plus Platform/Ops and Plugins, run zero-install GEO/FinOps audits and parse deterministic JSON exit codes."
      illustration={{
        src: '/img/ecosystem-packages.webp',
        alt: 'Isometric illustration of the unified aisaaskit CLI block connected to core contracts and modular runtime blocks',
        caption:
          '5 core S0–S5 CLI domains (discover · project · deploy · qa · growth) with progressive schema discovery and exit codes 0..9.',
      }}
    >
      <AnswerCard
        id="cli-short-answer"
        variant="capsule"
        eyebrow={`Short answer · Agent-first CLI v${version}`}
        heading="5-domain S0–S5 JSON CLI with FinOps, Wiki, 2026 GEO & Playwright QA"
        leadLabel="Short answer:"
        summary="The aisaaskit CLI centers on 5 core S0–S5 pipeline domains (discover, project — including project db and project env — deploy, qa, growth) plus Platform/Ops (console cred, console collector, workspace, ai, ops, meta) and Plugins (wiki, mail, mcp), with progressive schema discovery (schema --json), deterministic exit codes 0..9, zero-install 15-rule GEO/SSR auditing (npx aisaaskit qa seo --url https://your-app.com), Miniflare Hybrid Credits & multi-driver Stripe/Paddle/Polar.sh/Creem billing E2E checks (qa billing, qa pricing-parity), Karpathy Opportunity Wiki and local Playwright walkthroughs."
      />
      <h2>Discover a command or run a 10-second live URL audit</h2>
      <p>
        Audit any live Next.js, Lovable, Bolt or Cloudflare site without installing
        anything globally, or query the 4-level progressive schema catalog before
        invoking writes. Both dot-notation (<code>schema project.env.diff</code>) and quoted
        paths resolve directly to the level-3 input schema, risk, side effects and
        confirmation requirements.
      </p>
      <Code
        code={
          'npx aisaaskit qa seo --url https://your-app.com\naisaaskit next --json\naisaaskit meta next --json\naisaaskit --help\naisaaskit schema --json\naisaaskit schema project.env.diff --compact --json\naisaaskit schema "growth geo-evolve" --compact --json'
        }
      />
      <p>
        Mistyped CLI flags return a structured <code>UNKNOWN_FLAG</code> notice with
        a <code>Did you mean</code> suggestion instead of silent ignores. Install
        from <a href="https://www.npmjs.com/package/aisaaskit">npm (aisaaskit)</a>{' '}
        or test against the MIT starter at{' '}
        <a href="https://github.com/aisaaskit/cloudflare-saas-starter-lite">
          cloudflare-saas-starter-lite
        </a>
        .
      </p>

      <ComparisonTable
        id="cli-qa-matrix"
        heading="Built-in SEO/GEO audit & Playwright walkthrough CLI commands"
        caption="Deterministic verification commands included in the MIT aisaaskit CLI."
        columns={['Command', 'Engine', 'What it verifies']}
        rows={QA_CLI_TABLE}
      />

      <h2 id="discover">
        Pre-build discovery &amp; Karpathy Opportunity Wiki (<code>discover</code>{' '}
        &amp; <code>wiki</code>)
      </h2>
      <p>
        Before running <code>project init</code>, inspect your workspace&apos;s
        Karpathy LLM Opportunity Wiki to avoid duplicating researched niches, run
        Train/Holdout benchmark evaluations with <code>wiki eval</code>, and
        validate live search demand, pain points and RDAP domain availability.
      </p>
      <Code
        code={
          'aisaaskit wiki query "invoice extractor" --json\naisaaskit wiki eval run --split all --json\naisaaskit discover brief "invoice extractor" --json\naisaaskit discover pain "pdf invoice api" --json\naisaaskit discover spy https://example.com --json\naisaaskit discover domain invoicepilot.app --json'
        }
      />

      <h2 id="release">What shipped in v{version} (v0.3.22–v{version} highlights)</h2>
      <p>
        The <code>v{version}</code> release streamlines the unified CLI around{' '}
        <strong>5 core S0–S5 pipeline domains</strong> (<code>discover</code>,{' '}
        <code>project</code> [folding <code>project db</code> &amp;{' '}
        <code>project env</code>], <code>deploy</code>, <code>qa</code>,{' '}
        <code>growth</code>), consolidates Vault credentials &amp; external
        telemetry collectors under <code>console</code> (<code>console cred</code>,{' '}
        <code>console collector</code>), and ships 14 pure <code>aisaaskit-*</code>{' '}
        coding-agent skills (L0/L1/L2):
      </p>
      <ul>
        <li>
          <strong>
            Hybrid Credits FinOps &amp; Billing QA (<code>qa billing</code>,{' '}
            <code>qa pricing-parity</code>, <code>credits-governance</code>):
          </strong>{' '}
          Verifies <code>@aisaaskit/kit/credits</code> 2-phase{' '}
          <code>reserve/commit/release</code>, FIFO expiring subscription grants vs.
          non-expiring top-up packs, 14-day refund-window <code>introCredits</code>{' '}
          and partial/full refund clawbacks in local Miniflare D1, while{' '}
          <code>project verify</code> enforces monotonic pricing ladders (
          <code>billing.pricing_ladder_monotonic</code>), Cron maintenance wiring
          and custom-domain Cloudflare Web Analytics CSP allowlists.
        </li>
        <li>
          <strong>
            Multi-Driver Commerce &amp; Lifecycle Email (<code>mail</code>,{' '}
            <code>growth email</code>, <code>growth outreach</code>):
          </strong>{' '}
          Pairs <code>@aisaaskit/kit/commerce</code> (Stripe, Paddle, Polar.sh
          &amp; Creem checkout, webhooks &amp; portal, Email Magic Link/OTP +
          Google &amp; GitHub OAuth, and <code>?via=</code> affiliate attribution)
          with <code>@aisaaskit/kit/email</code> (RFC 8058 one-click unsubscribe,
          CAN-SPAM templates &amp; 4 lifecycle drips) plus zero-secret Console Vault
          Gmail operations (<code>aisaaskit mail</code>) and AI-citation outreach.
        </li>
        <li>
          <strong>
            Karpathy Opportunity Wiki, Console Vault &amp; Collectors, and 2026 GEO Matrix:
          </strong>{' '}
          Adds <code>aisaaskit wiki</code> (+ <code>wiki eval</code> Train/Holdout
          judge benchmarks), <code>aisaaskit console cred</code> (zero-plaintext
          Console Encrypted Vault credential injection),{' '}
          <code>aisaaskit console collector</code> (native GSC, Bing, OpenSEO,
          AdSense &amp; CWS collector management),{' '}
          <code>growth keyword-expand</code> (anti-cannibalization keyword
          clustering), <code>growth seo-matrix</code> (joint GSC/Bing/OpenSEO + live
          HTTP GEO probe) and <code>growth geo-evolve</code> (autonomous GEO
          evolution ticket loop).
        </li>
        <li>
          <strong>
            14 Pure <code>aisaaskit-*</code> Skills (L0–L2), Dual-Pipeline Routing
            &amp; Hosted MCP QA:
          </strong>{' '}
          Unifies all agent playbooks into 14 pure <code>aisaaskit-*</code> skills
          across L0 Entrypoints (2), L1 Workflows &amp; Loops (7) and L2 Specialist
          Guards (5) with <code>aisaaskit next</code> / <code>aisaaskit meta next</code>,
          while retaining <code>ai capabilities show/set</code>,{' '}
          <code>ai sandbox costs</code>, <code>ai sandbox verify</code>,{' '}
          <code>qa mcp</code> and <code>qa smoke --sitemap</code>.
        </li>
      </ul>
      <Code
        code={
          'aisaaskit qa billing --dir . --json\naisaaskit qa pricing-parity --project my-app --json\naisaaskit growth keyword-expand --project my-app --env production --json\naisaaskit growth seo-matrix --project my-app --env production --json\naisaaskit growth geo-evolve --project my-app --env production --dry-run --json\naisaaskit console cred list --env production --json\naisaaskit console collector list --env production --json\naisaaskit mail profile --json'
        }
      />

      <h3>Compare contracts &amp; run Playwright walkthroughs</h3>
      <p>
        Diff AppGraph snapshots before shipping, group runtime failures from
        sandbox logs, and walk desktop (1280px) + mobile (390px) routes in headless
        Playwright/Chromium with automatic <code>?utm_source=qa</code> and{' '}
        <code>X-AISaaS-QA: 1</code> traffic isolation.
      </p>
      <Code
        code={
          'aisaaskit project graph export --out .aisaas/base.json --json\naisaaskit project graph diff .aisaas/base.json --json\naisaaskit project logs --failures --env sandbox --json\naisaaskit qa walkthrough --env sandbox --browser --routes / --json'
        }
      />

      <h2>Domain reference (5 core S0–S5 domains + Platform &amp; Plugins)</h2>
      <p>
        Use <code>--help</code> (or <code>--help --all</code>) and{' '}
        <code>aisaaskit schema &lt;domain&gt; --json</code> before running writes.
        The primary single-project pipeline spans 5 core domains —{' '}
        <code>discover</code> (S0), <code>project</code> (S1–S2, including{' '}
        <code>project env</code>, <code>project db</code> &amp;{' '}
        <code>project graph</code>), <code>deploy</code> (S3), <code>qa</code>{' '}
        (S4) and <code>growth</code> (S5) — complemented by Platform/Ops (
        <code>console</code>, <code>workspace</code>, <code>ai</code>,{' '}
        <code>ops</code>, <code>meta</code>) and Plugins (<code>wiki</code>,{' '}
        <code>mail</code>, <code>mcp</code>). Execute project commands inside the
        repository or pass <code>--project &lt;id&gt;</code>.
      </p>
      {(
        [
          [
            'S0–S2 · Discovery, Opportunity Wiki & project lifecycle (discover, wiki, project, project env, project db)',
            'aisaaskit next --json\naisaaskit discover brief "invoice extractor" --json\naisaaskit wiki query "invoice extractor" --json\naisaaskit wiki eval runs --limit 5 --json\naisaaskit project init my-app --template tool-first --json\naisaaskit project env check --env sandbox --json\naisaaskit project env diff --from sandbox --to production --json\naisaaskit project db status --env sandbox --json\naisaaskit project upgrade --dry-run --json\naisaaskit project verify --json\naisaaskit doctor --json',
          ],
          [
            'S3–S4 · Plan-gated delivery, FinOps & active QA (deploy, qa)',
            'aisaaskit deploy plan --env sandbox --json\naisaaskit deploy push --env sandbox --plan latest --json\naisaaskit deploy verify --env sandbox --json\naisaaskit qa seo --json\naisaaskit qa billing --dir . --json\naisaaskit qa pricing-parity --project my-app --json\naisaaskit qa mcp --url https://aisaaskit.app/mcp --json\naisaaskit qa smoke --url https://aisaaskit.app --sitemap --json\naisaaskit qa walkthrough --serve --browser --all-pages --json',
          ],
          [
            'S5 · 2026 GEO matrix, lifecycle email & outreach (growth, mail)',
            'aisaaskit growth audit --env production --json\naisaaskit growth diagnose --project my-app --days 7 --env production --json\naisaaskit growth keyword-expand --project my-app --env production --json\naisaaskit growth seo-matrix --project my-app --env production --json\naisaaskit growth geo-evolve --project my-app --env production --dry-run --json\naisaaskit growth email templates --kind welcome --project my-app --name MyApp --url https://my-app.example --json\naisaaskit growth outreach targets --project my-app --env production --json\naisaaskit mail list --limit 5 --json',
          ],
          [
            'Platform & Ops · Console, Workspaces, Vault & telemetry collectors (console, console cred, console collector, workspace, ops)',
            'aisaaskit login\naisaaskit whoami --json\naisaaskit workspace list --json\naisaaskit console status --json\naisaaskit console policy show --json\naisaaskit console cred list --env production --json\naisaaskit console collector list --env production --json\naisaaskit console collector set --project my-app --type gsc --config \'{"gsc_property":"https://my-app.example/"}\' --json\naisaaskit ops ticket --help\naisaaskit logout',
          ],
          [
            'AI gateways, routing, capabilities, evals, 14 skills & MCP (ai, skill, mcp, meta)',
            'aisaaskit meta next --json\naisaaskit ai gateways list --json\naisaaskit ai routing show --project my-app --env sandbox --json\naisaaskit ai capabilities show --project my-app --env production --json\naisaaskit ai sandbox costs --project my-app --env production --json\naisaaskit ai eval run --json\naisaaskit ai sandbox verify --dir . --json\naisaaskit skill list --json\naisaaskit skill install --global --agent all --dry-run --json\naisaaskit mcp config --client claude',
          ],
        ] as const
      ).map(([label, code]) => (
        <Code key={label} label={label} code={code} />
      ))}

      <h2>Exit codes</h2>
      <p>
        When parsing <code>--json</code>, inspect <code>ok</code>,{' '}
        <code>status</code>, <code>verdict</code> and <code>error.exit_code</code>.
        An inconclusive verdict leaves evidence missing even when the process exits
        successfully.
      </p>
      <dl>
        {Object.entries(EXIT_CODES).map(([name, n]) => (
          <div key={name}>
            <dt>
              {n} · {name}
            </dt>
            <dd>{REASONS[n]}</dd>
          </div>
        ))}
      </dl>

      <FaqAccordion
        id="cli-faq"
        heading="SEO/GEO Audit & Playwright CLI FAQ"
        items={DOCS_CLI_FAQ}
      />
    </DocsLayout>
  )
}
