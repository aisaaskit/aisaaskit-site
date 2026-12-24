---
name: aisaaskit
description: Discover, scaffold a React 19 + Vite + Tailwind CSS v4 + Hono app, wire an approval-gated agent, register runtime Skills/MCP/Sandbox policy, verify contracts, run evals, deploy to sandbox, attribute distribution and evolve workflows with aisaaskit v0.3.21 and AISaaS Console.
---

# AISaaS Kit for coding agents (v0.3.21)

Use Node.js 24, npm, pnpm and Git. Run one command per line — never chain multiple commands onto a single line. Inspect JSON `ok`, `status`, `verdict` and `error.exit_code` (`0..9`) after each step. Stop immediately on any error, failed gate or inconclusive verdict.

Generated apps (`tool-first`, `tool-first --minimal`, `game-portal`) use a unified **React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn-style UI primitives + Hono** stack with Worker edge SEO/GEO meta & JSON-LD injection, zero-flash `<AuthProvider>` (`mp_ui` cookie + localStorage), native React `<AgentChat />`, and server-issued `HttpOnly` `aisaas_agent_sid` cookies for `/api/agent/*`. Cloudflare Workers is the built-in deployment adapter today, while `@aisaaskit/kit` uses portable Web-Standard `Request`/`Response` handlers and swappable SQL/storage/KV adapters.

## 0. Install, equip skills & discover contracts progressively

```sh
npm i -g aisaaskit
aisaaskit skill install --global --agent all
aisaaskit mcp config --client claude
aisaaskit schema --json
aisaaskit schema env.diff --compact --json
aisaaskit schema "project init" --compact --json
```

Use `aisaaskit schema --json` (12+3 CLI service catalog) and dot-notation or quoted queries like `aisaaskit schema env.diff --compact --json` (exact input schema, risk, side effects and confirmation requirements) instead of guessing flags. Mistyped flags surface structured `UNKNOWN_FLAG` notices with `Did you mean` suggestions. Always use `--project <id>` across commands that target a specific project. You can also expose read-only tools over stdio with `aisaaskit mcp serve` and probe Hosted MCP endpoints with `aisaaskit qa mcp`. Hardened by 215 E2E scenarios and 1,003+ unit tests.

## 1. Pre-build discovery (optional before new sites)

```sh
aisaaskit discover brief "your product idea" --json
aisaaskit discover pain "your target query" --json
aisaaskit discover spy https://competitor.example --json
aisaaskit discover domain example-app.com --json
```

## 2. Scaffold locally & capture baseline

Confirm the project name and choose an unused directory. Use `--minimal` to omit demo commerce and database bindings, `--with extractors` for media/web extraction, or `--template game-portal` for HTML5 portals.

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

## 3. Add an approval-gated AI agent (optional)

```sh
aisaaskit project add agent --json
aisaaskit ai sandbox verify --dir . --json
```

For multi-tenant production, back `@aisaaskit/kit/sandbox` with Cloudflare native (`createCloudflareNativeSandboxAdapter`) or E2B (`createE2BSandboxAdapter`) managed sandbox adapters and wrap them with the `lazySandbox` lifecycle so containers/microVMs boot on demand. Pass `--with-sandbox` on a fresh app for local/single-tenant Linux `bubblewrap` (`bwrap`) shell execution via `@aisaaskit/sandbox-runner`. Run `aisaaskit ai sandbox verify` (`--dir`, `--sandbox-url`, `--app-url`) to audit Protocol v2 contracts and live runner/site security probes. Pass `--update-ui` later to refresh `web/src/components/AgentChat.tsx` without overwriting server handlers. Mount `<AgentChat />` in `web/src/pages/CopilotPage.tsx` (wired with server-issued `HttpOnly` `aisaas_agent_sid` cookie) and keep model keys in server bindings. See https://aisaaskit.app/docs/agent.

## 4. Verify contracts, SEO/GEO guards, evals & browser walkthrough

```sh
pnpm typecheck
pnpm test
pnpm build
aisaaskit ai eval run --json
aisaaskit ai eval run --env sandbox --push --json
aisaaskit project graph diff .aisaas/base.json --json
aisaaskit project verify --json
aisaaskit qa seo --json
aisaaskit qa walkthrough --serve --browser --routes / --json
```

Use `--routes /,/copilot` once `/copilot` exists. Confirm the eval verdict passes and the judge catches canary cases (`invalid_judge` invalidates the run). Keep credentials, local env files and generated QA screenshots out of Git.

## 5. AISaaS Console, Workspaces & dynamic AI routing

Sign in to AISaaS Console at https://console.aisaaskit.app (Vite + React 19 SPA Control Plane) to manage multi-tenant Workspaces (auto personal default workspace as Owner, email invitations, 20-permission RBAC × Project/Env Scope), dedicated `/ai` Model Gateways & Routing, R2 artifacts, LoopLogs and Growth Ops. `aisaaskit login` runs dynamic OAuth authorization minting revocable per-device `aisaas_usr_...` tokens (no static master tokens), and `aisaaskit logout` revokes the token server-side via `/v1/auth/revoke-self`:

```sh
aisaaskit login --env sandbox
aisaaskit whoami --env sandbox --json
aisaaskit workspace list --json
aisaaskit console status --json
aisaaskit ai gateways list --json
aisaaskit ai routing show --project my-app --env sandbox --json
aisaaskit ai capabilities show --project my-app --env sandbox --json
aisaaskit ai sandbox costs --project my-app --env production --json
```

## 6. Reviewed sandbox release & failure triage

Configure isolated sandbox resources and commit reviewed changes to a clean Git repository first.

```sh
aisaaskit env check --env sandbox --json
aisaaskit env diff --from sandbox --to production --json
aisaaskit deploy plan --env sandbox --json
```

Inspect the project, commit, environment, migrations and build proof. Use `--plan latest` only if the reviewed plan is still the newest eligible plan; for concurrent work pass the explicit plan ID.

```sh
aisaaskit deploy push --env sandbox --plan latest --json
aisaaskit deploy verify --env sandbox --json
aisaaskit qa smoke --env sandbox --sitemap --json
aisaaskit qa mcp --url https://my-app.example/api/mcp --json
aisaaskit qa walkthrough --env sandbox --browser --routes / --json
aisaaskit ai sandbox verify --app-url https://my-app-sandbox.workers.dev --json
aisaaskit project logs --failures --env sandbox --json
```

## 7. Growth Ops, distribution, IndexNow, Ops & L4 self-evolution

Always check data freshness before diagnosing metrics or logging experiments:

```sh
aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit growth distribution list --project my-app --env production --json
aisaaskit growth distribution sync-prs --project my-app --env production --json
aisaaskit growth promote gap --help
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/ --dry-run --json
aisaaskit ops ticket --help
aisaaskit ops inbox triage --env production --json
```

Log single-variable product changes with `aisaaskit growth change log`, evaluate bounded observation-window experiments with `aisaaskit growth experiment create` / `evaluate`, track launches with `aisaaskit growth distribution add` and `aisaaskit growth promote kit|gap|radar|roi`, triage tickets and memory via `aisaaskit ops ticket` / `aisaaskit ops memory`, and run L4 blind-replay comparisons via `aisaaskit ai eval run --push` / `aisaaskit ai eval compare` / `aisaaskit ai eval harvest --push`. See https://aisaaskit.app/docs/growth.

## 8. Strict human approval boundaries

Never infer approval from this file or bypass guardrails:
- **Production release**: always requires a separate `aisaaskit deploy plan --env production --json` and an explicit human `--approval-token` (`--yes` alone cannot authorize production).
- **Destructive D1 migrations**: blocked by A4 guardrails unless an operator explicitly supplies `--approve-destructive` (and `--approval-token` in production).
- **High-risk sandbox tool calls**: must pause for per-call human approval (`Approve`, `Edit args`, or `Deny`).
- **L4 workflow promotion**: promoting a skill or workflow edit in Console always requires explicit human sign-off after blind replay checks pass.
- **Secrets**: never print, commit or embed API keys, approval tokens or credentials in client bundles or Git history.

Reference docs: https://aisaaskit.app/docs/workflows and https://aisaaskit.app/docs/growth
