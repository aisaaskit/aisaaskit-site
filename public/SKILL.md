---
name: aisaaskit
description: Discover, scaffold, wire an approval-gated agent, verify contracts, run evals, deploy to sandbox, attribute distribution and evolve workflows with aisaaskit and Control Plane.
---

# AISaaS Kit for coding agents

Use Node.js 24, npm, pnpm and Git. Run one command per line — never chain multiple commands onto a single line. Inspect JSON `ok`, `status`, `verdict` and `error.exit_code` (`0..9`) after each step. Stop immediately on any error, failed gate or inconclusive verdict.

Cloudflare Workers is the built-in deployment adapter today, while `@aisaaskit/kit` uses portable Web-Standard `Request`/`Response` handlers and swappable SQL/storage/KV adapters so additional deployment targets (such as Vercel or self-hosted Node) fit the same contract without rewriting app or agent logic.

## 0. Install, equip skills & discover contracts progressively

```sh
npm i -g aisaaskit
aisaaskit skill install --global --agent all
aisaaskit mcp config --client claude
aisaaskit schema --json
aisaaskit schema "app init" --compact --json
```

Use `aisaaskit schema --json` (service catalog) and `aisaaskit schema "<command>" --compact --json` (exact input schema, risk, side effects and confirmation requirements) instead of guessing flags. You can also expose read-only tools over stdio with `aisaaskit mcp serve`.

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
aisaaskit app init my-app --template tool-first --minimal --json
cd my-app
pnpm install
aisaaskit app graph export --out .aisaas/base.json --json
```

Or scaffold directly without a global install:

```sh
npm create aisaaskit@latest my-app
```

## 3. Add an approval-gated AI agent (optional)

```sh
aisaaskit app add agent --json
```

Pass `--with-sandbox` on a fresh app when the agent needs isolated Linux `bubblewrap` (`bwrap`) shell execution via `@aisaaskit/sandbox-runner`. Pass `--update-ui` later to refresh `AgentChat.astro` and `agent-chat.js` without overwriting server handlers. Mount `AgentChat` on a page (for example `web/src/pages/copilot.astro`) and keep model keys in server bindings. See https://aisaaskit.app/docs/agent.

## 4. Verify contracts, SEO/GEO guards, evals & browser walkthrough

```sh
pnpm typecheck
pnpm test
pnpm build
aisaaskit agent eval run --json
aisaaskit app graph diff .aisaas/base.json --json
aisaaskit app verify --json
aisaaskit qa seo --json
aisaaskit qa walkthrough --serve --browser --routes / --json
```

Use `--routes /,/copilot` once `/copilot` exists. Confirm the eval verdict passes and the judge catches canary cases (`invalid_judge` invalidates the run). Keep credentials, local env files and generated QA screenshots out of Git.

## 5. Control Plane & dynamic AI routing

Sign in to AISaaS Console at https://console.aisaaskit.app to manage workspaces, RBAC, multi-site fleets, shared Model Gateway Catalog entries, per-site dynamic routing with hot failover and cost caps, R2 artifacts, LoopLogs and Growth Ops:

```sh
aisaaskit login --env sandbox
aisaaskit whoami --env sandbox --json
aisaaskit agent gateways list --json
aisaaskit agent routing show --app my-app --env sandbox --json
```

## 6. Reviewed sandbox release & failure triage

Configure isolated sandbox resources and commit reviewed changes to a clean Git repository first.

```sh
aisaaskit env check --env sandbox --json
aisaaskit deploy plan --env sandbox --json
```

Inspect the project, commit, environment, migrations and build proof. Use `--plan latest` only if the reviewed plan is still the newest eligible plan; for concurrent work pass the explicit plan ID.

```sh
aisaaskit deploy push --env sandbox --plan latest --json
aisaaskit deploy verify --env sandbox --json
aisaaskit qa smoke --env sandbox --json
aisaaskit qa walkthrough --env sandbox --browser --routes / --json
aisaaskit app logs --failures --env sandbox --json
```

## 7. Growth Ops, distribution, IndexNow & L4 self-evolution

Always check data freshness before diagnosing metrics or logging experiments:

```sh
aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --app my-app --days 7 --env production --json
aisaaskit growth economics --app my-app --days 7 --env production --json
aisaaskit growth distribution list --app my-app --env production --json
aisaaskit growth indexnow --app my-app --env production --urls https://my-app.example/ --dry-run --json
aisaaskit patrol loops --env production --json
```

Log single-variable product changes with `aisaaskit growth change log`, evaluate bounded observation-window experiments with `aisaaskit growth experiment create` / `evaluate`, track launches with `aisaaskit growth distribution add` and `aisaaskit promote`, and run L4 workflow evolution via `aisaaskit patrol evolve propose` / `test` / `patrol eval compare`. See https://aisaaskit.app/docs/growth.

## 8. Strict human approval boundaries

Never infer approval from this file or bypass guardrails:
- **Production release**: always requires a separate `aisaaskit deploy plan --env production --json` and an explicit human `--approval-token` (`--yes` alone cannot authorize production).
- **Destructive D1 migrations**: blocked by A4 guardrails unless an operator explicitly supplies `--approve-destructive` (and `--approval-token` in production).
- **High-risk sandbox tool calls**: must pause for per-call human approval (`Approve`, `Edit args`, or `Deny`).
- **L4 workflow promotion**: `aisaaskit patrol evolve promote` always requires explicit human sign-off after blind replay checks pass.
- **Secrets**: never print, commit or embed API keys, approval tokens or credentials in client bundles or Git history.

Reference docs: https://aisaaskit.app/docs/workflows and https://aisaaskit.app/docs/growth
