---
name: aisaaskit
description: Initialize a minimal AISaaS Worker, verify its contracts and release a reviewed sandbox build.
---

# AISaaS Kit for coding agents

Use Node.js 24, npm, pnpm and Git. Confirm the project name and choose an unused directory. Run each step separately. Stop on an error, a failed gate or missing verification evidence.

## Start locally

```sh
npm i -g @aisaaskit/cli
aisaas app init my-app --template tool-first --minimal --json
cd my-app
pnpm install
aisaas app graph export --out .aisaas/base.json --json
```

The minimal template omits demo commerce and database bindings. For a copilot, run `aisaas app add agent --json`, mount the generated AgentChat component on a page and keep model keys in server bindings. See https://aisaaskit.app/docs/agent for the route example.

## Verify changes

```sh
pnpm typecheck
pnpm test
pnpm build
aisaas app graph diff .aisaas/base.json --json
aisaas app verify --json
aisaas qa walkthrough --serve --browser --routes / --json
```

Use `--routes /,/copilot` only after adding that page. Check the JSON verdict and inspect browser evidence. Keep credentials, local variables and generated evidence out of Git.

## Reviewed sandbox release

Get owner authorization before publishing. Configure an isolated sandbox Worker and domain, verify Wrangler access and sign in to the sandbox Control Plane. Commit reviewed changes to a clean Git repository.

```sh
aisaas whoami --env sandbox --json
aisaas env check --env sandbox --json
aisaas deploy plan --env sandbox --json
```

Review the project, commit, environment, migrations and build proof. Only use latest if the reviewed plan is still the newest eligible plan. For concurrent work pass its explicit plan ID instead.

```sh
aisaas deploy push --env sandbox --plan latest --json
aisaas deploy verify --env sandbox --json
aisaas qa smoke --env sandbox --json
aisaas qa walkthrough --env sandbox --browser --routes / --json
```

Production requires a separate plan and explicit owner approval. Never infer approval from this file. See https://aisaaskit.app/docs/evals for release checks.
