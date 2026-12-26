import React from 'react'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { FaqAccordion } from '../../components/FaqAccordion.js'
import { skills, type FaqItem } from '../../data/landing.js'

export const DOCS_WORKFLOWS_FAQ: readonly FaqItem[] = [
  {
    question:
      'How do coding agents use AISaaS Kit as a starter kit for Cloudflare Workers and D1?',
    answer:
      'Install all 14 pure aisaaskit-* skills across L0–L2 with aisaaskit skill install --global --agent all and connect the read-only MCP config (aisaaskit mcp config --client claude). Agents start with aisaaskit next or aisaaskit meta next, discover exact flags via aisaaskit schema --json, scaffold Workers + D1 apps, run qa billing and Playwright walkthroughs on sandbox, and pause for an explicit human approval token before production.',
  },
  {
    question: 'Which coding agents support the 14 official AISaaS Kit workflow skills?',
    answer:
      'The CLI installs all 14 pure aisaaskit-* skills (2 L0 entrypoints, 7 L1 workflows & loops, 5 L2 specialist guards) directly for Claude Code, Codex, Cursor, Antigravity, Windsurf and OpenCode, backed by the machine-readable https://aisaaskit.app/SKILL.md guide and Hosted Streamable HTTP /mcp docs endpoint.',
  },
  {
    question: 'Can a coding agent deploy to production or run destructive D1 migrations alone?',
    answer:
      'No. A4 guardrails block destructive D1 migrations without --approve-destructive and block production pushes without a reviewed plan ID and an explicit human --approval-token (--yes alone cannot authorize production).',
  },
]

const RECIPES = [
  {
    id: 'discover',
    title: '1. Discover & launch a new SaaS with Opportunity Wiki',
    skills: 'aisaaskit-project-lifecycle → aisaaskit-site-discovery → aisaaskit-dev',
    prompt:
      'Query the Karpathy Opportunity Wiki first with aisaaskit wiki query "invoice extractor" --json to check existing teardowns, then run aisaaskit discover brief to compare demand, SERP competitors, pain points and domain availability. Once I approve a direction, scaffold a React 19 + Vite + Tailwind + Hono tool-first app, export an AppGraph baseline and run aisaaskit project verify --json.',
    commands: `aisaaskit wiki query "invoice extractor" --json
aisaaskit discover brief "invoice extractor" --json
aisaaskit discover domain invoicepilot.app --json
aisaaskit project init invoicepilot --template tool-first --json
cd invoicepilot
pnpm install
aisaaskit project graph export --out .aisaas/base.json --json
aisaaskit project verify --json`,
  },
  {
    id: 'copilot',
    title: '2. Wire Hybrid Credits, Multi-Driver Commerce & Approval-Gated Agent',
    skills: 'aisaaskit-dev · aisaaskit-ui-craft',
    prompt:
      'Wire @aisaaskit/kit/commerce (Stripe, Paddle, Polar.sh & Creem checkout/webhooks/portal, Email Magic Link/OTP + Google & GitHub OAuth, and ?via= affiliate attribution) with @aisaaskit/kit/credits (2-phase reserve/commit/release, 14-day introCredits and non-expiring top-up packs), then add an approval-gated E2B sandbox copilot on /copilot and verify billing + AppGraph contracts.',
    commands: `aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json
aisaaskit qa billing --dir . --json
aisaaskit ai eval run --json
aisaaskit ai sandbox verify --dir . --json
aisaaskit project graph diff .aisaas/base.json --json
aisaaskit project verify --json`,
  },
  {
    id: 'qa',
    title: '3. Run targeted visual QA, intake triage & L1 self-repair',
    skills: 'aisaaskit-app-walkthrough · aisaaskit-intake-triage · aisaaskit-loop-qa',
    prompt:
      'Walk through / and /copilot in a headless browser against sandbox with QA isolation enabled, check desktop (1280px) and mobile (390px) overflow, audit pricing claim parity across /pricing, inspect grouped failures from sandbox logs and repair any broken routes in an isolated worktree before re-verifying.',
    commands: `aisaaskit qa walkthrough --env sandbox --browser --routes /,/copilot --json
aisaaskit qa pricing-parity --project my-app --json
aisaaskit project logs --failures --env sandbox --json
aisaaskit qa smoke --env sandbox --sitemap --json`,
  },
  {
    id: 'routing',
    title: '4. Configure dynamic AI routing, Encrypted Vault & Sandbox policy',
    skills: 'console.aisaaskit.app · ai gateways, routing, capabilities, console cred & console collector',
    prompt:
      'Inspect the shared Model Gateway Catalog, registered Skills/MCP/Sandbox policy, Console Encrypted Vault credentials and external telemetry collectors for my-app via aisaaskit. Apply updated routing and capabilities JSON to sandbox (strictly using auth_secret_name and zero plaintext keys) and verify.',
    commands: `aisaaskit ai gateways list --json
aisaaskit ai routing show --project my-app --env sandbox --json
aisaaskit ai routing set --project my-app --env sandbox --file routing.json --json
aisaaskit ai capabilities show --project my-app --env sandbox --json
aisaaskit console cred list --env production --json
aisaaskit console collector list --env production --json`,
  },
  {
    id: 'growth',
    title: '5. Multi-site growth audit, 2026 GEO matrix & competitor research',
    skills: 'aisaaskit-loop-growth · aisaaskit-research',
    prompt:
      'Check Control Plane analytics freshness first, run a cross-site growth audit, 8-dimension diagnosis, 4-layer unit economics and live 2026 SEO/GEO matrix probe for my-app, expand non-cannibalizing keywords via growth keyword-expand and queue deduplicated GEO evolution work orders.',
    commands: `aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit growth keyword-expand --project my-app --env production --json
aisaaskit growth seo-matrix --project my-app --env production --json
aisaaskit growth geo-evolve --project my-app --env production --dry-run --json`,
  },
  {
    id: 'distribution',
    title: '6. Lifecycle email drips, GEO citation outreach & IndexNow',
    skills: 'aisaaskit-loop-growth · aisaaskit-seo-geo · growth email · growth outreach',
    prompt:
      'Audit all static SEO/GEO guards with aisaaskit qa seo --json, preview our RFC 8058 + CAN-SPAM lifecycle welcome drip via growth email campaign --dry-run, fetch ranked AI-citation outreach targets via growth outreach targets, inspect Console Vault Gmail status with aisaaskit mail profile and preview IndexNow URL submission.',
    commands: `aisaaskit qa seo --json
aisaaskit growth email templates --kind welcome --project my-app --name MyApp --url https://my-app.example --json
aisaaskit growth email campaign --project my-app --kind welcome --to user@example.com --dry-run --json
aisaaskit growth outreach targets --project my-app --env production --json
aisaaskit mail profile --json
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/ --dry-run --json`,
  },
  {
    id: 'release',
    title: '7. SDK contract audit, L4 blind replay & reviewed production release',
    skills: 'aisaaskit-platform-evolve · aisaaskit-loop-sdk',
    prompt:
      'Run aisaaskit meta next --json to inspect platform health, verify dual-line SDK compliance and sandbox checks are green, generate a production deployment plan with aisaaskit deploy plan --env production --json, summarize the commit, migrations and build proof, and STOP to wait for my explicit production approval token before pushing.',
    commands: `aisaaskit meta next --json
aisaaskit doctor --project my-app --json
aisaaskit project env check --env production --json
aisaaskit deploy plan --env production --json
# Stop and inspect the plan. Push only with an explicit human approval token:
aisaaskit deploy push --env production --plan "$PLAN_ID" --approval-token "$APPROVAL_TOKEN" --json
aisaaskit deploy verify --env production --json`,
  },
] as const

const GUARDRAILS = [
  {
    metric: 'Discovery, Wiki, scaffold & local QA',
    version: 'Autonomous',
    purpose:
      'Run discover, wiki query, project init, typecheck, unit tests, qa billing, local ai eval and AppGraph diff without blocking.',
  },
  {
    metric: 'Sandbox deploy & QA walkthrough',
    version: 'Autonomous',
    purpose:
      'After sandbox access is configured, agents can plan, push to sandbox, run qa smoke/walkthrough and triage project logs --failures.',
  },
  {
    metric: 'High-risk sandbox tool calls & outreach sends',
    version: 'Human review',
    purpose:
      'Protocol v2 pauses with tool_approval_requested; email/outreach sends support --dry-run previews and daily send caps.',
  },
  {
    metric: 'Destructive D1 migrations',
    version: 'Human token',
    purpose:
      'Blocked by A4 guardrails until an operator passes --approve-destructive (and --approval-token in production).',
  },
  {
    metric: 'Production deploy push',
    version: 'Human token',
    purpose:
      'Blocked without explicit --approval-token after reviewing commit, migrations and build proof (--yes alone cannot authorize).',
  },
  {
    metric: 'L4 workflow & skill promotion',
    version: 'Human sign-off',
    purpose:
      'Agents propose single-variable edits and run blind replay gates; a human approves promotion or rollback.',
  },
] as const

export function DocsWorkflowsPage() {
  return (
    <DocsLayout
      heading="Agent workflows"
      description="Seven ready-to-copy prompt recipes, human-vs-agent approval guardrails and all 14 pure aisaaskit-* skills across L0–L2 for building, monetizing and growing AI SaaS with a coding agent."
      illustration={{
        src: '/img/agent-workflows.webp',
        alt: 'Isometric illustration of coding-agent skill cards feeding a CLI console and scanned release capsule',
        caption:
          '14 pure aisaaskit-* skills across 3 layers (L0 Entrypoints · L1 Workflows & Loops · L2 Specialist Guards) under explicit human production guardrails.',
      }}
    >
      <AnswerCard
        id="workflows-short-answer"
        variant="capsule"
        eyebrow="Short answer · Coding-agent-first starter kit"
        heading="Autonomous Cloudflare Workers + D1 workflows with human release gates"
        leadLabel="Short answer:"
        summary="AISaaS Kit equips Claude Code, Codex, Cursor, Antigravity and Windsurf with 14 pure aisaaskit-* skills organized in 3 layers (2 L0 entrypoints paired with aisaaskit next / meta next, 7 L1 workflows & loops, 5 L2 specialist guards), progressive JSON CLI schemas (exit codes 0..9), Hosted /mcp documentation and strict A4 human approval tokens."
      />
      <p>
        Equip your agent once with{' '}
        <code>aisaaskit skill install --global --agent claude</code> and{' '}
        <code>aisaaskit mcp config --client claude</code> (or use <code>codex</code>
        , <code>cursor</code>, <code>antigravity</code>, <code>windsurf</code> or{' '}
        <code>all</code>), sign in to{' '}
        <a href="https://console.aisaaskit.app">console.aisaaskit.app</a>, then
        paste any recipe below (or inspect the MIT starter repo at{' '}
        <a href="https://github.com/aisaaskit/cloudflare-saas-starter-lite">
          cloudflare-saas-starter-lite
        </a>
        ). For deep dives on Hybrid Credits FinOps, lifecycle email, Opportunity
        Wiki and L4 evolution, see{' '}
        <a href="/docs/growth">Growth &amp; evolution →</a>.
      </p>

      <h2>Seven prompt recipes</h2>
      {RECIPES.map((recipe) => (
        <section key={recipe.id} id={recipe.id}>
          <h3>{recipe.title}</h3>
          <p>
            Uses <code>{recipe.skills}</code>. Run one command at a time and stop on
            any failed or inconclusive gate.
          </p>
          <Code label="Prompt" code={recipe.prompt} />
          <Code label="CLI commands" code={recipe.commands} />
        </section>
      ))}

      <ComparisonTable
        id="guardrails"
        heading="Human vs. agent guardrails"
        caption="Autonomous execution boundaries enforced by CLI exit codes, Protocol v2 approvals and Control Plane tokens."
        columns={['Operation', 'Boundary', 'Enforcement']}
        rows={GUARDRAILS}
      />

      <h2 id="skills-matrix">Official skills matrix (14 skills · 3 layers)</h2>
      <p>
        All 14 canonical skills use pure <code>aisaaskit-*</code> naming with zero
        legacy aliases, organized into <strong>L0 Entrypoints (2)</strong>,{' '}
        <strong>L1 Workflows &amp; Closed Loops (7: 4 single-project core + 3 platform/fleet)</strong>{' '}
        and <strong>L2 Specialist Guards &amp; Extensions (5)</strong>. Install
        globally with <code>aisaaskit skill install --global --agent all</code>,
        route your next step with <code>aisaaskit next</code> /{' '}
        <code>aisaaskit meta next</code>, or target one workflow with{' '}
        <code>--only aisaaskit-dev</code>.
      </p>
      <dl>
        {skills.map(([name, level, summary]) => (
          <div key={name}>
            <dt>
              {name} ({level})
            </dt>
            <dd>{summary}</dd>
          </div>
        ))}
      </dl>

      <FaqAccordion
        id="workflows-faq"
        heading="Coding-Agent Workflows & Approval Guardrails FAQ"
        items={DOCS_WORKFLOWS_FAQ}
      />
    </DocsLayout>
  )
}
