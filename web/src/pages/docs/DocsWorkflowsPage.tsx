import React from 'react'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { skills } from '../../data/landing.js'

const RECIPES = [
  {
    id: 'discover',
    title: '1. Discover & launch a new SaaS from scratch',
    skills: 'aisaas-site-discovery → aisaas-dev',
    prompt:
      'Use aisaaskit discover brief to validate "invoice extractor" and compare demand, SERP competitors, pain points and domain availability. Once I approve a direction, scaffold a React 19 + Vite + Tailwind + Hono tool-first app with aisaaskit project init, export an AppGraph baseline and run aisaaskit project verify --json.',
    commands: `aisaaskit discover brief "invoice extractor" --json
aisaaskit discover domain invoicepilot.app --json
aisaaskit project init invoicepilot --template tool-first --json
cd invoicepilot
pnpm install
aisaaskit project graph export --out .aisaas/base.json --json
aisaaskit project verify --json`,
  },
  {
    id: 'copilot',
    title: '2. Add an approval-gated AI Copilot with isolated sandbox',
    skills: 'aisaas-dev',
    prompt:
      'Add an approval-gated agent copilot with sandbox support to this project using aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json. Mount <AgentChat /> in CopilotPage.tsx on /copilot, keep shell execution behind per-call approval, run the scripted eval suite and verify the AppGraph diff.',
    commands: `aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json
aisaaskit ai eval run --json
aisaaskit ai sandbox verify --dir . --json
aisaaskit project graph diff .aisaas/base.json --json
aisaaskit project verify --json`,
  },
  {
    id: 'qa',
    title: '3. Run targeted visual QA & self-repair',
    skills: 'aisaas-app-walkthrough',
    prompt:
      'Walk through / and /copilot in a headless browser against sandbox with QA isolation enabled, check desktop (1280px) and mobile (390px) overflow, inspect grouped failures from sandbox logs and fix any broken routes before re-verifying.',
    commands: `aisaaskit qa walkthrough --env sandbox --browser --routes /,/copilot --json
aisaaskit project logs --failures --env sandbox --json
aisaaskit qa smoke --env sandbox --json`,
  },
  {
    id: 'routing',
    title: '4. Configure dynamic AI routing, Skills/MCP & Sandbox policy in Console',
    skills: 'console.aisaaskit.app · ai gateways, routing & capabilities',
    prompt:
      'Inspect the shared Model Gateway Catalog, current sandbox routing and registered Skills/MCP/Sandbox policy for my-app via aisaaskit. Apply updated routing and capabilities JSON to sandbox (using auth_secret_name only, never raw keys) and verify.',
    commands: `aisaaskit ai gateways list --json
aisaaskit ai routing show --project my-app --env sandbox --json
aisaaskit ai routing set --project my-app --env sandbox --file routing.json --json
aisaaskit ai capabilities show --project my-app --env sandbox --json
aisaaskit ai capabilities set --project my-app --env sandbox --file capabilities.json --json`,
  },
  {
    id: 'growth',
    title: '5. Run multi-site growth audit & controlled experiments',
    skills: 'aisaas-growth-ops',
    prompt:
      'Check Control Plane analytics freshness first, run a cross-site growth audit, 8-dimension diagnosis and sandbox compute cost breakdown for my-app over the last 7 days with blind-spot disclosure, then log a single-variable growth change and create a bounded observation-window experiment.',
    commands: `aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit ai sandbox costs --project my-app --env production --json`,
  },
  {
    id: 'distribution',
    title: '6. Track promotion launches, SEO guards & IndexNow',
    skills: 'aisaas-growth-ops · growth promote · seo-geo-component-guard',
    prompt:
      'Audit all 15 static SEO/GEO guards with aisaaskit qa seo --json, register our launch directory and newsletter submissions via aisaaskit growth distribution add, check directory gaps with aisaaskit growth promote gap and preview IndexNow URL submission.',
    commands: `aisaaskit qa seo --json
aisaaskit growth distribution add --project my-app --env production --channel directory --target-name "AI Tools Directory" --submitted-url https://my-app.example --status submitted --json
aisaaskit growth promote gap --help
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/ --dry-run --json`,
  },
  {
    id: 'release',
    title: '7. Reviewed production release',
    skills: 'aisaas-dev',
    prompt:
      'Verify sandbox is green, generate a production deployment plan with aisaaskit deploy plan --env production --json, summarize the commit, migrations and build proof, and STOP to wait for my explicit production approval token before pushing.',
    commands: `aisaaskit env check --env production --json
aisaaskit deploy plan --env production --json
# Stop and inspect the plan. Push only with an explicit human approval token:
aisaaskit deploy push --env production --plan "$PLAN_ID" --approval-token "$APPROVAL_TOKEN" --json
aisaaskit deploy verify --env production --json`,
  },
] as const

const GUARDRAILS = [
  {
    metric: 'Discovery, scaffold & local checks',
    version: 'Autonomous',
    purpose:
      'Run discover, project init, typecheck, unit tests, local ai eval and AppGraph diff without blocking.',
  },
  {
    metric: 'Sandbox deploy & QA walkthrough',
    version: 'Autonomous',
    purpose:
      'After sandbox access is configured, agents can plan, push to sandbox, run qa smoke/walkthrough and triage project logs --failures.',
  },
  {
    metric: 'High-risk sandbox tool calls',
    version: 'Human review',
    purpose:
      'Protocol v2 pauses with tool_approval_requested; the user approves once, edits arguments or denies.',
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
      description="Seven ready-to-copy prompt recipes, human-vs-agent approval guardrails and all nine official skills for building and operating AI SaaS with a coding agent."
      illustration={{
        src: '/img/agent-workflows.webp',
        alt: 'Isometric illustration of coding-agent skill cards feeding a CLI console and scanned release capsule',
        caption:
          'Nine L1–L4 skills orchestrating autonomous local/sandbox steps under explicit human production guardrails.',
      }}
    >
      <p>
        Equip your agent once with{' '}
        <code>aisaaskit skill install --global --agent claude</code> and{' '}
        <code>aisaaskit mcp config --client claude</code> (or use <code>codex</code>
        , <code>cursor</code>, <code>antigravity</code> or <code>all</code>), sign
        in to{' '}
        <a href="https://console.aisaaskit.app">console.aisaaskit.app</a>, then
        paste any recipe below. For deep dives on funnels, distribution and L4
        evolution, see <a href="/docs/growth">Growth &amp; evolution →</a>.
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

      <h2 id="skills-matrix">Official skills matrix (9 skills)</h2>
      <p>
        Install all nine skills globally with{' '}
        <code>aisaaskit skill install --global --agent all</code>, or target a
        single workflow with <code>--only aisaas-dev</code>.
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
    </DocsLayout>
  )
}
