---
name: aisaaskit
description: Discover opportunities via Karpathy Wiki, scaffold a React 19 + Vite 6 + Tailwind CSS v4 + Hono app, wire Hybrid Credits FinOps + Stripe/Paddle/Polar.sh/Creem commerce + Google/GitHub OAuth + RFC 8058 lifecycle email + approval-gated agents, verify contracts, run 2026 GEO & local Playwright QA, and evolve workflows with aisaaskit v0.3.44 and AISaaS Console.
---

# AISaaS Kit for coding agents (v0.3.44)

Use Node.js 24, npm, pnpm and Git. Run one command per line — never chain multiple commands onto a single line. Inspect JSON `ok`, `status`, `verdict` and `error.exit_code` (`0..9`) after each step. Stop immediately on any error, failed gate or inconclusive verdict.

Generated apps (`tool-first`, `tool-first --minimal`, `game-portal`) use a unified **React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + shadcn-style UI primitives + Hono** stack with Worker edge SEO/GEO meta & JSON-LD injection, `@aisaaskit/kit/commerce` (Stripe, Paddle, Polar.sh & Creem checkout/webhooks/portal, Email Magic Link/OTP + Google & GitHub OAuth, `?via=` affiliate attribution), `@aisaaskit/kit/credits` (2-phase `reserve/commit/release`, FIFO expiring grants + permanent top-up packs, 14-day `introCredits`), `@aisaaskit/kit/email` (RFC 8058 one-click unsubscribe, CAN-SPAM templates & 4 lifecycle drip sequences), zero-flash `<AuthProvider>`, native React `<AgentChat />`, and server-issued `HttpOnly` `aisaas_agent_sid` cookies for `/api/agent/*`.

## 0. Install, equip all 14 pure `aisaaskit-*` skills & discover contracts progressively

```sh
npm i -g aisaaskit
aisaaskit skill install --global --agent all
aisaaskit mcp config --client claude
aisaaskit next --json
aisaaskit meta next --json
aisaaskit schema --json
aisaaskit schema project.env.diff --compact --json
aisaaskit schema "project init" --compact --json
```

Equip all 14 pure `aisaaskit-*` skills organized in 3 layers (zero legacy aliases) or target one via `--only aisaaskit-dev`:
- **L0 Entrypoints (2)**: `aisaaskit-project-lifecycle` (S0–S5 single-project loop, paired with `aisaaskit next`), `aisaaskit-platform-evolve` (M0–M4 platform self-evolution & blind-replay meta-evolution, paired with `aisaaskit meta next`)
- **L1 Workflows & Loops (7)**: Single-project core (`aisaaskit-site-discovery`, `aisaaskit-dev`, `aisaaskit-app-walkthrough`, `aisaaskit-loop-growth`) + Platform & fleet loops (`aisaaskit-intake-triage`, `aisaaskit-loop-qa`, `aisaaskit-loop-sdk`)
- **L2 Specialist Guards & Extensions (5)**: `aisaaskit-ui-craft`, `aisaaskit-seo-geo`, `aisaaskit-research` (dual-mode read-only topic + competitor research), `aisaaskit-game-release`, `aisaaskit-ml-loop`

Use `aisaaskit next --json` inside any app repo for zero-network stage routing, `aisaaskit meta next --json` for platform evolution proposals, and `aisaaskit schema --json` across the 5 core S0–S5 pipeline domains (`discover`, `project` [including `project db` & `project env`], `deploy`, `qa`, `growth`) plus Platform/Ops (`console cred`, `console collector`, `workspace`, `ai`, `ops`, `meta`) and Plugins (`wiki`, `mail`, `mcp`) instead of guessing flags. Mistyped flags surface structured `UNKNOWN_FLAG` notices with `Did you mean` suggestions. Always pass `--project <id>` on project-scoped commands. Audit any live URL in 10 seconds without global install via `npx aisaaskit qa seo --url https://your-app.com`.

## 1. Pre-build discovery & Karpathy Opportunity Wiki

```sh
aisaaskit wiki query "your product idea" --json
aisaaskit discover brief "your product idea" --json
aisaaskit discover pain "your target query" --json
aisaaskit discover spy https://competitor.example --json
aisaaskit discover domain example-app.com --json
```

Query and curate the Karpathy LLM Opportunity Wiki (`aisaaskit wiki index/read/write/query/compile/lint/graduate/sync/topic`) and benchmark research quality with Train/Holdout splits via `aisaaskit wiki eval run --split all --json`.

## 2. Scaffold locally & capture baseline

Confirm the project name and choose an unused directory. Use `--minimal` to omit demo commerce and database bindings, `--with extractors` for `@aisaaskit/extractors` (`v0.1.2`) media/web extraction, or `--template game-portal` for HTML5 portals.

```sh
aisaaskit project init my-app --template tool-first --minimal --json
cd my-app
pnpm install
aisaaskit project graph export --out .aisaas/base.json --json
```

Or scaffold directly without a global install:

```sh
npm create aisaaskit@latest my-app
```

## 3. Add an approval-gated AI agent & FinOps guardrails (optional)

```sh
aisaaskit project add agent --json
aisaaskit ai sandbox verify --dir . --json
```

For multi-tenant production, back `@aisaaskit/kit/sandbox` with Cloudflare native (`createCloudflareNativeSandboxAdapter`) or E2B (`createE2BSandboxAdapter`) managed sandbox adapters wrapped in `lazySandbox`, and meter variable model/compute spend through `@aisaaskit/kit/credits` (`reserve` -> `commit` / `release` + hourly `runMaintenance()` Cron). Pass `--update-ui` later to refresh `web/src/components/AgentChat.tsx` without overwriting server handlers. Ensure custom-domain Workers allow `https://static.cloudflareinsights.com` (`script-src`) and `https://cloudflareinsights.com` (`connect-src`) in `Content-Security-Policy`. See https://aisaaskit.app/docs/kit and https://aisaaskit.app/docs/agent.

## 4. Verify contracts, Hybrid Credits billing, SEO/GEO guards, evals & browser QA

```sh
pnpm typecheck
pnpm test
pnpm build
aisaaskit ai eval run --json
aisaaskit ai eval run --env sandbox --push --json
aisaaskit project graph diff .aisaas/base.json --json
aisaaskit project verify --json
aisaaskit qa billing --dir . --json
aisaaskit qa seo --json
aisaaskit qa walkthrough --serve --browser --routes / --json
```

`aisaaskit project verify --json` enforces dual-line SDK version governance, managed-module drift checks, `billing.pricing_ladder_monotonic` (top-up `$/credit >=` subscription `$/credit`), `credits.cron_maintenance_wired` and `csp.cloudflare_insights_custom_domain`. Keep credentials, local env files and generated QA screenshots out of Git.

## 5. AISaaS Console, Workspaces, Encrypted Vault & external setup

Sign in to AISaaS Console at https://console.aisaaskit.app (Vite + React 19 SPA Control Plane) to manage multi-tenant Workspaces (20-permission RBAC × Project/Env Scope), 1P `/e` conversion funnels, 4-layer AI cost ledger, Rubric v5 SEO/GEO static patrols, BYO Runner ticket dispatch, Console Encrypted Vault credentials (`aisaaskit console cred`), native external telemetry collectors (`aisaaskit console collector`), `/ai` Model Gateways & Capabilities Registry, R2 artifacts, LoopLogs and Growth Ops. Run `aisaaskit login` (without `--env sandbox` so the default production Console profile is stored cleanly) to mint a revocable per-device `aisaas_usr_...` OAuth token:

```sh
aisaaskit login
aisaaskit whoami --json
aisaaskit workspace list --json
aisaaskit console status --json
aisaaskit ai gateways list --json
aisaaskit ai routing show --project my-app --env sandbox --json
aisaaskit ai capabilities show --project my-app --env sandbox --json
aisaaskit ai sandbox costs --project my-app --env production --json
aisaaskit console cred list --env production --json
aisaaskit console collector list --env production --json
```

External Day-0 → Day-1 setup checklist (https://aisaaskit.app/docs#external-setup):
1. Mint `AISAAS_DASHBOARD_TOKEN` in Console and bind via `wrangler secret put AISAAS_DASHBOARD_TOKEN --env production`.
2. Authenticate Cloudflare (`npx wrangler login`), provision D1/R2 (`aisaaskit project env provision --env sandbox --json`) and run migrations (`aisaaskit project db migrate --env sandbox --json`).
3. Configure payment secrets (Paddle, Stripe, Polar.sh, or Creem) via `wrangler secret put` and point your provider webhook to `https://your-app.com/api/billing/webhook`.
4. After reviewed production deploy, optionally install `@aisaaskit/plugin-patrol` on your own host as a self-hosted BYO Patrol Runner to execute Console QA and repair tickets.

## 6. Reviewed sandbox release & failure triage

Configure isolated sandbox resources and commit reviewed changes to a clean Git repository first.

```sh
aisaaskit project env check --env sandbox --json
aisaaskit project env diff --from sandbox --to production --json
aisaaskit project db status --env sandbox --json
aisaaskit deploy plan --env sandbox --json
```

Inspect the project, commit, environment, migrations and build proof. Use `--plan latest` only if the reviewed plan is still the newest eligible plan; for concurrent work pass the explicit plan ID.

```sh
aisaaskit deploy push --env sandbox --plan latest --json
aisaaskit deploy verify --env sandbox --json
aisaaskit qa smoke --env sandbox --sitemap --json
aisaaskit qa pricing-parity --project my-app --json
aisaaskit qa mcp --url https://my-app.example/api/mcp --json
aisaaskit qa walkthrough --env sandbox --browser --routes / --json
aisaaskit ai sandbox verify --app-url https://my-app-sandbox.workers.dev --json
aisaaskit project logs --failures --env sandbox --json
```

## 7. Growth Ops, 2026 GEO Matrix, Lifecycle Email, Outreach & L4 self-evolution

Always check data freshness before diagnosing metrics or logging experiments:

```sh
aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit growth keyword-expand --project my-app --env production --json
aisaaskit growth seo-matrix --project my-app --env production --json
aisaaskit growth geo-evolve --project my-app --env production --dry-run --json
aisaaskit growth email campaign --project my-app --kind welcome --to user@example.com --dry-run --json
aisaaskit growth outreach targets --project my-app --env production --json
aisaaskit mail profile --json
aisaaskit growth distribution list --project my-app --env production --json
aisaaskit growth distribution sync-prs --project my-app --env production --json
aisaaskit growth promote gap --help
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/ --dry-run --json
aisaaskit ops ticket --help
aisaaskit ops inbox triage --env production --json
```

Log single-variable product changes with `aisaaskit growth change log`, evaluate bounded observation-window experiments with `aisaaskit growth experiment create` / `evaluate`, run RFC 8058 lifecycle drips and AI-citation outreach via `growth email` / `growth outreach` / `aisaaskit mail`, and run L4 blind-replay comparisons via `aisaaskit ai eval run --push` / `compare` / `harvest --push`. See https://aisaaskit.app/docs/growth and https://aisaaskit.app/pricing.

## 8. Strict human approval boundaries

Never infer approval from this file or bypass guardrails:
- **Production release**: always requires a separate `aisaaskit deploy plan --env production --json` and an explicit human `--approval-token` (`--yes` alone cannot authorize production).
- **Destructive D1 migrations**: blocked by A4 guardrails unless an operator explicitly supplies `--approve-destructive` (and `--approval-token` in production).
- **High-risk sandbox tool calls**: must pause for per-call human approval (`Approve`, `Edit args`, or `Deny`).
- **L4 workflow promotion**: promoting a skill or workflow edit in Console always requires explicit human sign-off after blind replay checks pass.
- **Secrets**: never print, commit or embed API keys, Vault secrets, approval tokens or credentials in client bundles or Git history.

Reference docs: https://aisaaskit.app/docs/workflows, https://aisaaskit.app/docs/growth and https://aisaaskit.app/pricing
