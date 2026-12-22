# aisaaskit

The analyzer accepts anonymous text, checks heading structure, links and length, and returns suggestions. It stores summary metrics in D1. CSV downloads require Pro access.

## Local verification

Use Node 24 and pnpm 10. Run the commands below in the generated project. Re-running app add is safe. Billing enables auth automatically. The first dev start builds Astro, applies local D1 migrations and starts the Worker. Restart it after editing Astro pages.

```sh
aisaas app add billing
pnpm install
pnpm typecheck
pnpm test
aisaas app build
aisaas app dev --port 4321
```

In a second terminal, use a local Chromium executable via CHROME_BIN or run pnpm exec playwright install chromium once. Inspect tests/business.mjs before running it in a trusted project. This creates a local QA account and a simulated order.

```sh
aisaas app verify --url http://127.0.0.1:4321 --env local
aisaas qa walkthrough --url http://127.0.0.1:4321 --browser --journey tests/business.mjs --json
aisaas growth sync run --local-events --env sandbox --dry-run
```

Local test accounts use a one-time display of a recovery key. The Worker stores hashes and issues a one-day session. Local upgrades never charge a card. The /admin page reads local QA counts only. For the Dashboard, set AISAAS_DASHBOARD_URL and AISAAS_CONTROL_TOKEN outside the repository. Removing --dry-run sends only internal events to the sandbox, creating the project if missing. Use --all to replay. Loop logs are a separate stream.

## Sandbox

Replace the placeholder domain, D1 IDs and R2 buckets with isolated Cloudflare resources. Apply migrations to the appropriate database before enabling traffic. Set provider credentials as Worker secrets. Google needs GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and the HTTPS callback /api/auth/google/callback. Paddle uses PADDLE_ENV (`sandbox` or `live`), PADDLE_API_KEY, PADDLE_CLIENT_TOKEN, PADDLE_WEBHOOK_SECRET, and plan-specific price IDs: `PADDLE_MONTHLY_PRICE_ID` (falls back to `PADDLE_PRICE_ID`) for Pro Monthly and optional `PADDLE_LIFETIME_PRICE_ID` for Lifetime Pass (unconfigured plans are hidden/disabled and rejected with HTTP 400 `PLAN_NOT_CONFIGURED`). Set /api/billing/pay as the default payment page. Send `transaction.completed`, `transaction.paid`, `transaction.refunded`, `adjustment.created`, `adjustment.updated`, `subscription.created`, `subscription.activated`, `subscription.updated`, `subscription.canceled`, and `subscription.past_due` events to /api/billing/webhook.

Run app verify with --env sandbox and --url against the deployed HTTPS origin to check configuration. Independently confirm Google login and a sandbox checkout, signed delivery, refund and loss of access. Local simulations and test fixtures cannot confirm provider configuration. A deploy plan marked preview_only cannot be pushed.

### Remote sandbox event readback

Use the sandbox DB binding named DB and a unique database named after the project with the suffix `-sandbox-db`. After an HTTPS walkthrough, run the commands below from the project root. The second invocation sends only QA metadata missing from the local checkpoint for that destination. Use `--all` for a deliberate replay. The CLI reads the sandbox credentials file only as a pair, with no explicit URL or token override.

```sh
aisaas growth sync run --local-events --env sandbox --remote --dry-run --json
aisaas growth sync run --local-events --env sandbox --remote --json
```

The sandbox classifies every event as internal. Compare `excluded_qa_events` with the Dashboard total across all runs. A zero human count is expected. The local demo order and a signed Paddle payment are separate outcomes. Existing Dashboard project definitions stay intact, so check the registered journey for older projects.
