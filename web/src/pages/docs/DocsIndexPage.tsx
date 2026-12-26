import React from 'react'
import { baseline, createCmd, install, verify } from '../../../../shared/builder.js'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { FaqAccordion } from '../../components/FaqAccordion.js'
import type { ComparisonRow, FaqItem } from '../../data/landing.js'

const starterPrompt =
  'Read https://aisaaskit.app/SKILL.md and use aisaaskit to build an AI SaaS app with an approval-gated agent copilot, verify contracts, run evals, and walk through sandbox.'

const STARTER_MATRIX: readonly ComparisonRow[] = [
  {
    metric: 'npm create aisaaskit@latest',
    version: 'Full CLI scaffold',
    purpose:
      'React 19 + Vite 6 + Tailwind v4 + Hono SSR on Cloudflare Workers & D1, Stripe/Paddle/Polar.sh/Creem commerce, Google & GitHub OAuth, Hybrid Credits, Agent v2 and 15-rule qa seo.',
  },
  {
    metric: 'cloudflare-saas-starter-lite',
    version: 'MIT GitHub starter',
    purpose:
      'Minimal open-source Cloudflare Workers + D1 + Stripe/Paddle/Polar.sh/Creem + Google & GitHub OAuth + SEO guardrails reference repo you can clone and inspect in minutes.',
  },
  {
    metric: '@aisaaskit/kit + @aisaaskit/core',
    version: 'Drop-in npm SDK',
    purpose:
      'Adopt Hybrid Credits FinOps, multi-driver commerce (Stripe, Paddle, Polar.sh, Creem), Google & GitHub OAuth, RFC 8058 email, Hosted MCP and SSR SEO helpers inside an existing Workers or Node app.',
  },
]

export const DOCS_QUICKSTART_FAQ: readonly FaqItem[] = [
  {
    question:
      'How do I scaffold a Cloudflare Workers SaaS boilerplate with D1, Paddle billing, and SEO guardrails?',
    answer:
      'Run npm create aisaaskit@latest my-app or clone https://github.com/aisaaskit/cloudflare-saas-starter-lite. Both ship React 19 + TypeScript + Vite 6 + Hono SSR on Cloudflare Workers and D1 ($0–$5/mo baseline) with pre-wired Stripe, Paddle, Polar.sh & Creem billing, Google & GitHub OAuth, Hybrid Credits, and 15-rule SEO/GEO guardrails verified by npx aisaaskit qa seo.',
  },
  {
    question:
      'Why is AISaaS Kit designed as a coding-agent-first SaaS starter kit for Cloudflare Workers and D1?',
    answer:
      'Every aisaaskit CLI command outputs deterministic JSON with exit codes 0..9, exposes progressive schemas via aisaaskit schema --json plus aisaaskit next / meta next routing, bundles 14 pure aisaaskit-* L0–L2 skills for Claude Code, Codex, Cursor and Antigravity, and requires explicit human approval tokens before destructive D1 migrations or production pushes.',
  },
  {
    question: 'Which npm packages should I install to use AISaaS Kit?',
    answer:
      'Install aisaaskit globally for CLI workflows (npm i -g aisaaskit) and add @aisaaskit/kit plus @aisaaskit/core to your application dependencies (npm i @aisaaskit/kit @aisaaskit/core). All core packages are MIT-licensed.',
  },
]

export function DocsIndexPage() {
  return (
    <DocsLayout
      description="Equip Claude Code, Codex, Cursor or Antigravity with AISaaS Kit in three steps, or run the CLI manually for local development."
      illustration={{
        src: '/img/agent-workflows.webp',
        alt: 'Isometric illustration of modular skill cards slotting into a central CLI console and release pipeline',
        caption:
          'Equip skills + MCP once, then drive scaffold, verify, eval and sandbox delivery via JSON CLI contracts.',
      }}
    >
      <AnswerCard
        id="quickstart-short-answer"
        variant="capsule"
        eyebrow="Short answer · Coding-agent starter kit"
        heading="Scaffold a Cloudflare Workers + D1 AI SaaS in 3 steps"
        leadLabel="Short answer:"
        summary="Install the aisaaskit CLI (npm i -g aisaaskit), register all 14 pure aisaaskit-* L0–L2 skills plus read-only MCP config for Claude Code, Codex, Cursor or Antigravity, run aisaaskit next (or aisaaskit meta next for platform evolution), and scaffold a React 19 + TypeScript + Vite + Tailwind v4 + Hono app on Cloudflare Workers, D1 and R2 with built-in Stripe/Paddle/Polar.sh/Creem + Hybrid Credits billing, Google & GitHub OAuth, AI guardrails and local Playwright QA."
      />
      <h2>Recommended path: with a coding agent</h2>
      <p>
        AISaaS Kit is designed for coding agents first. Every CLI command returns
        structured JSON with exit codes <code>0..9</code>, progressive schema
        discovery and explicit approval boundaries. Cloudflare Workers is the
        built-in deploy adapter today, while the runtime and storage adapters stay
        portable on Web Standards.
      </p>

      <h3>1. Install the unified CLI</h3>
      <p>Use Node.js 24 with npm, pnpm and Git.</p>
      <Code label="Terminal" code={install} />

      <h3>2. Equip your agent with 14 L0–L2 Skills and MCP</h3>
      <p>
        Install all 14 pure <code>aisaaskit-*</code> skills globally (2 L0
        entrypoints, 7 L1 workflows &amp; loops, 5 L2 specialist guards) and
        generate the read-only MCP config for your coding agent. Swap{' '}
        <code>claude</code> for <code>codex</code>, <code>cursor</code>,{' '}
        <code>antigravity</code>, <code>windsurf</code> or <code>all</code> (for
        skills), and <code>codex</code>, <code>cursor</code> or{' '}
        <code>generic</code> (for MCP). Use <code>aisaaskit next --json</code> for
        single-project stage guidance or <code>aisaaskit meta next --json</code> for
        platform self-evolution.
      </p>
      <Code
        label="Skills + MCP + Next-step router"
        code={`aisaaskit skill install --global --agent claude
aisaaskit mcp config --client claude
aisaaskit next --json
aisaaskit meta next --json`}
      />

      <h3>3. Connect AISaaS Console</h3>
      <p>
        Sign in to{' '}
        <a href="https://console.aisaaskit.app">console.aisaaskit.app</a> via
        dynamic OAuth (minting a revocable per-device <code>aisaas_usr_...</code>{' '}
        token — no static master tokens) to access multi-tenant Workspaces,
        20-permission RBAC, deployment plans, dedicated <code>/ai</code> Model
        Gateways &amp; Capabilities Registry, Agent Eval scorecards &amp; Golden
        Cases, R2 QA screenshot evidence, LoopLogs and Growth Ops. Run{' '}
        <code>aisaaskit login</code> without <code>--env sandbox</code> so your
        default Console profile works cleanly for production commands (avoiding
        profile-mismatch <code>401</code> errors). Revoke anytime with{' '}
        <code>aisaaskit logout</code>.
      </p>
      <Code
        label="AISaaS Console OAuth login"
        code={`aisaaskit login
aisaaskit whoami --json
aisaaskit workspace list --json`}
      />

      <h3>4. Give your coding agent a real prompt</h3>
      <p>
        Paste this starter prompt into your coding agent. It reads{' '}
        <a href="/SKILL.md">SKILL.md</a> (or connects to our read-only MCP at{' '}
        <code>https://aisaaskit.app/mcp</code>), discovers exact flags via{' '}
        <code>aisaaskit schema --json</code>, scaffolds the Worker, wires the
        approval-gated copilot, runs evals and browser QA on sandbox, and stops
        before production.
      </p>
      <Code label="Starter prompt" code={starterPrompt} />
      <p>
        Want specialized prompts for market discovery, dynamic AI routing, targeted
        QA repair, distribution attribution or growth audits? See{' '}
        <a href="/docs/workflows">Agent workflows (7 prompt recipes) →</a>.
      </p>

      <h2>Manual CLI &amp; local development</h2>
      <p>
        Prefer to scaffold and inspect a project by hand? Use{' '}
        <code>create-aisaaskit</code> to create a React 19 + TypeScript + Vite +
        Tailwind CSS v4 + shadcn + Hono <code>tool-first</code> (or{' '}
        <code>--minimal</code> / <code>game-portal</code>) app and run it locally.
      </p>
      <Code
        label="Local scaffold"
        code={`${createCmd}
cd my-app
pnpm install
pnpm dev`}
      />
      <p>
        Open the local dev URL printed by <code>pnpm dev</code> in a browser. Stop
        the server with Ctrl+C, then save the starting AppGraph, mount the agent
        capability and verify locally without needing model keys.
      </p>
      <Code
        label="Mount agent & verify"
        code={`${baseline}
aisaaskit project add agent --json
pnpm typecheck
pnpm test
pnpm build
aisaaskit ai eval run --json
${verify}`}
      />
      <p>
        For live inference, supply <code>AI_GATEWAY_URL</code>,{' '}
        <code>AI_MODEL</code> and <code>AI_API_KEY</code> as server bindings (or
        manage dynamic routing and runtime capabilities from{' '}
        <a href="https://console.aisaaskit.app">console.aisaaskit.app</a>). Keep
        keys out of source control and browser code. You can also clone the
        companion MIT starter at{' '}
        <a href="https://github.com/aisaaskit/cloudflare-saas-starter-lite">
          github.com/aisaaskit/cloudflare-saas-starter-lite
        </a>{' '}
        or install{' '}
        <a href="https://www.npmjs.com/package/aisaaskit">aisaaskit</a>,{' '}
        <a href="https://www.npmjs.com/package/@aisaaskit/kit">@aisaaskit/kit</a>{' '}
        and{' '}
        <a href="https://www.npmjs.com/package/@aisaaskit/core">@aisaaskit/core</a>{' '}
        directly from npm.
      </p>

      <h2 id="external-setup">External Setup Checklist (Day-0 → Day-1)</h2>
      <p>
        Going from a local scaffold to a live production Cloudflare Worker with
        Console telemetry, billing webhooks and optional BYO Patrol Runner takes
        four explicit steps:
      </p>
      <ol>
        <li>
          <strong>
            Console Workspace &amp; Ingestion Token (
            <code>AISAAS_DASHBOARD_TOKEN</code>):
          </strong>{' '}
          Run <code>aisaaskit login</code>, create or select a Workspace in{' '}
          <a href="https://console.aisaaskit.app">console.aisaaskit.app</a>,
          register your project slug and mint a workspace ingestion token. Bind it
          as a Worker secret — never commit tokens into Git or{' '}
          <code>wrangler.jsonc</code>.
        </li>
        <li>
          <strong>
            Cloudflare Auth &amp; D1/R2 Provisioning (
            <code>project env provision</code>):
          </strong>{' '}
          Authenticate Wrangler with your own Cloudflare account, preview resource
          creation first, provision isolated sandbox and production D1/R2 bindings
          and run schema migrations.
        </li>
        <li>
          <strong>
            Payment Keys &amp; Webhook Route (Paddle / Stripe / Polar.sh / Creem):
          </strong>{' '}
          Store your chosen provider&apos;s API keys, price IDs and webhook signing
          secret via <code>wrangler secret put</code>, point your merchant
          dashboard webhook URL to{' '}
          <code>https://your-app.com/api/billing/webhook</code> (the unified
          endpoint registered by <code>@aisaaskit/kit/commerce</code>), and verify
          credit grants and clawbacks locally with{' '}
          <code>aisaaskit qa billing --dir . --json</code>.
        </li>
        <li>
          <strong>
            Production Release &amp; BYO Patrol Runner (
            <code>@aisaaskit/plugin-patrol</code>):
          </strong>{' '}
          Verify contracts, generate a reviewed production plan, push with an
          explicit human <code>--approval-token</code>, and optionally install{' '}
          <code>@aisaaskit/plugin-patrol</code> on your own trusted machine or CI
          runner to claim and execute Console QA &amp; repair tickets.
        </li>
      </ol>
      <Code
        label="Day-0 → Day-1 external setup commands"
        code={`# 1. Authenticate Console & inspect your workspace
aisaaskit login
aisaaskit workspace list --json

# 2. Authenticate Cloudflare, provision D1/R2 & migrate
npx wrangler login
aisaaskit project env provision --env sandbox --dry-run --json
aisaaskit project env provision --env sandbox --json
aisaaskit project db migrate --env sandbox --json

# 3. Bind Console token & billing secrets (Paddle or Stripe example)
npx wrangler secret put AISAAS_DASHBOARD_TOKEN --env production
npx wrangler secret put PADDLE_API_KEY --env production
npx wrangler secret put PADDLE_WEBHOOK_SECRET --env production
# Point your Paddle/Stripe/Polar/Creem webhook to: https://your-app.com/api/billing/webhook
aisaaskit qa billing --dir . --json

# 4. Verify, plan production & optionally connect a self-hosted BYO Patrol Runner
aisaaskit project verify --json
aisaaskit deploy plan --env production --json
npm i -g @aisaaskit/plugin-patrol`}
      />

      <ComparisonTable
        id="starter-options"
        heading="Cloudflare Workers + D1 starter options"
        caption="Choose between the full coding-agent CLI scaffold, the MIT starter repository or direct npm SDK adoption."
        columns={['Entry point', 'Format', 'Included capabilities']}
        rows={STARTER_MATRIX}
      />

      <FaqAccordion
        id="quickstart-faq"
        heading="Quickstart & Boilerplate FAQ"
        items={DOCS_QUICKSTART_FAQ}
      />
    </DocsLayout>
  )
}
