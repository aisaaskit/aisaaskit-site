import React from 'react'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { FaqAccordion } from '../../components/FaqAccordion.js'
import { version, type ComparisonRow, type FaqItem } from '../../data/landing.js'

const KIT_MODULES_TABLE: readonly ComparisonRow[] = [
  {
    metric: '@aisaaskit/kit/credits',
    version: 'D1 Hybrid Ledger',
    purpose:
      'Two-phase reserve/commit/release, FIFO expiring subscription grants + permanent top-ups, 14-day introCredits & refund clawbacks.',
  },
  {
    metric: '@aisaaskit/kit/commerce',
    version: 'Stripe/Paddle/Polar/Creem',
    purpose:
      'Multi-driver checkout, billing portal, verified webhooks (/api/billing/webhook), Email Magic Link/OTP + Google & GitHub OAuth and ?via= affiliate attribution.',
  },
  {
    metric: '@aisaaskit/kit/entitlements',
    version: 'AI Cost Guardrails',
    purpose:
      'Per-tenant monthlyRuns, maxCostUsdPerRun and maxSteps caps paired with calculateModelCredits margin floors.',
  },
  {
    metric: '@aisaaskit/kit/seo',
    version: 'Edge SSR & GEO',
    purpose:
      'buildPageHeadMeta, renderPageHeadHtml (1200x630 OG, max-image-preview:large, JSON-LD) and buildFaqPageJsonLd 1:1 parity.',
  },
  {
    metric: '@aisaaskit/kit/tracking',
    version: '1P QA/Bot Isolation',
    purpose:
      'Same-origin POST /e and /api/events collector isolating ?utm_source=qa, internal=1, X-AISaaS-QA and bot UAs from human funnels.',
  },
]

export const DOCS_KIT_FAQ: readonly FaqItem[] = [
  {
    question:
      'How do I build multi-tenant SaaS billing and AI cost guardrails on Cloudflare Workers with @aisaaskit/kit?',
    answer:
      'Combine registerCommerce (@aisaaskit/kit/commerce) for Stripe, Paddle, Polar.sh & Creem checkout/webhooks (/api/billing/webhook), createCreditsLedger (@aisaaskit/kit/credits) on Cloudflare D1 for atomic two-phase reserve/commit/release with 14-day introCredits, and defineEntitlements (@aisaaskit/kit/entitlements) plus per-run maxCostUsd and maxSteps caps to prevent runaway LLM or sandbox spend.',
  },
  {
    question:
      'Why is @aisaaskit/kit considered a strong TypeScript SDK for building AI SaaS on Cloudflare Workers?',
    answer:
      '@aisaaskit/kit runs on Web-Standard Request/Response APIs with <10ms Workers isolate cold starts and swappable D1, Node SQLite, PostgreSQL, MySQL and R2/S3 adapters, unifying Stripe/Paddle/Polar.sh/Creem billing, Google & GitHub OAuth, Hybrid Credits FinOps, RFC 8058 lifecycle email, Protocol v2 agents, Hosted MCP and edge SEO/GEO under one MIT license.',
  },
  {
    question: 'Where can I inspect a working MIT starter using @aisaaskit/kit and @aisaaskit/core?',
    answer:
      'Clone https://github.com/aisaaskit/cloudflare-saas-starter-lite or install @aisaaskit/kit and @aisaaskit/core from npm (https://www.npmjs.com/package/@aisaaskit/kit and https://www.npmjs.com/package/@aisaaskit/core).',
  },
]

export function DocsKitPage() {
  return (
    <DocsLayout
      description="Portable Web-Standard TypeScript runtime with Hybrid Credits FinOps, multi-driver Stripe, Paddle, Polar.sh & Creem commerce, Google & GitHub OAuth, RFC 8058 lifecycle email, AI routing, Hosted MCP, first-party tracking and edge SEO/GEO."
      illustration={{
        src: '/img/portable-runtime.webp',
        alt: 'Isometric illustration of a Web-Standard motherboard with swappable SQL, object storage, AI router and security modules',
        caption:
          'Hot-swappable SQL, storage, Hybrid Credits Ledger, Stripe/Paddle/Polar.sh/Creem commerce, Google & GitHub OAuth, lifecycle email, AI router and Hosted MCP behind one Web-Standard runtime.',
      }}
    >
      <AnswerCard
        id="kit-short-answer"
        variant="capsule"
        eyebrow={`Short answer · TypeScript SDK v${version}`}
        heading="Portable Cloudflare Workers + D1 AI SaaS runtime"
        leadLabel="Short answer:"
        summary="@aisaaskit/kit is an MIT-licensed Web-Standard TypeScript SDK for building profitable multi-tenant AI SaaS on Cloudflare Workers, D1 and R2 (plus swappable PostgreSQL, MySQL, Node SQLite and S3 adapters). It bundles the @aisaaskit/kit/credits Hybrid Credits Ledger (2-phase reserve/commit/release, FIFO expiring grants + permanent top-up packs and 14-day introCredits), multi-driver Stripe, Paddle, Polar.sh & Creem commerce + Email Magic Link/OTP + Google & GitHub OAuth + ?via= affiliate attribution, @aisaaskit/kit/email RFC 8058 lifecycle drips, dynamic AI routing with maxCostUsd guardrails, Hosted MCP and React 19 SSR edge SEO/GEO."
      />
      <Code code="npm i @aisaaskit/kit @aisaaskit/core" />
      <p>
        Published on npm as{' '}
        <a href="https://www.npmjs.com/package/@aisaaskit/kit">@aisaaskit/kit</a>{' '}
        and{' '}
        <a href="https://www.npmjs.com/package/@aisaaskit/core">@aisaaskit/core</a>
        , with a companion MIT reference repo at{' '}
        <a href="https://github.com/aisaaskit/cloudflare-saas-starter-lite">
          github.com/aisaaskit/cloudflare-saas-starter-lite
        </a>
        .
      </p>
      <ComparisonTable
        id="kit-modules-matrix"
        heading="Multi-tenant billing, AI cost guardrails & edge SEO modules"
        caption="Core @aisaaskit/kit subpaths for building profitable AI SaaS on Cloudflare Workers and D1."
        columns={['Subpath', 'Capability', 'Production role']}
        rows={KIT_MODULES_TABLE}
      />
      <p>
        <code>@aisaaskit/kit</code> is built on portable Web-Standard{' '}
        <code>Request</code>/<code>Response</code> handlers and swappable storage
        adapters. Cloudflare Workers is the first-class built-in deployment adapter
        today, while the same application and agent code runs in Node.js or
        containers and plugs into additional edge/serverless adapters without
        rewriting business logic.
      </p>

      <h2 id="credits">
        Hybrid Credits Ledger &amp; FinOps Margin Governance (
        <code>@aisaaskit/kit/credits</code>)
      </h2>
      <p>
        AI inference costs vary per model and payload, making flat unlimited plans a
        margin hazard. <code>@aisaaskit/kit/credits</code> provides a D1-native,
        portable Hybrid Credits Ledger purpose-built for recurring subscription
        grants plus permanent non-expiring credit packs:
      </p>
      <ul>
        <li>
          <strong>Two-phase atomic reservations:</strong>{' '}
          <code>reserve</code> → <code>commit</code> (exact or partial settle) /{' '}
          <code>release</code> prevents concurrent oversell on Workers/D1, while
          hourly Cron maintenance (<code>ledger.runMaintenance()</code>) reclaims
          orphaned TTL reservations and expires elapsed cycle grants.
        </li>
        <li>
          <strong>FIFO bucketed grants + non-expiring top-ups:</strong> Monthly
          expiring subscription grants (with optional <code>rolloverCap</code>) are
          consumed FIFO before permanent <code>topup</code> credit packs, backed by
          an append-only immutable <code>credit_ledger</code> audit trail.
        </li>
        <li>
          <strong>14-day refund-window protection &amp; clawbacks:</strong> Set{' '}
          <code>introCredits &lt; credits</code> (default{' '}
          <code>introWindowDays: 14</code>) to cap heavy consumption during the
          refund window and auto-unlock the remainder via{' '}
          <code>ensureIntroCreditsUnlock</code>; full or partial refunds execute
          idempotent pro-rata clawbacks via <code>createCommerceCreditsHooks</code>.
        </li>
        <li>
          <strong>Anti-underpricing FinOps gates:</strong>{' '}
          <code>calculateModelCredits</code> enforces per-model gross-margin floors,{' '}
          <code>aisaaskit project verify</code> audits{' '}
          <code>credits-governance</code> rules (
          <code>billing.pricing_ladder_monotonic</code> so top-up{' '}
          <code>$/credit &gt;=</code> subscription <code>$/credit</code>, plus{' '}
          <code>credits.cron_maintenance_wired</code>), and{' '}
          <code>aisaaskit qa billing</code> runs an isolated Miniflare D1 E2E suite.
        </li>
      </ul>
      <Code
        label="server/credits.ts"
        code={`import {
  createCreditsLedger,
  createSqlCreditsLedgerStore,
  createCommerceCreditsHooks,
  calculateModelCredits,
} from '@aisaaskit/kit/credits'
import { createCloudflareD1Adapter } from '@aisaaskit/kit/adapters'

export function makeLedger(db: D1Database) {
  const ledger = createCreditsLedger({
    store: createSqlCreditsLedgerStore(createCloudflareD1Adapter(db)),
  })
  return { ledger, hooks: createCommerceCreditsHooks({ ledger }) }
}

// Two-phase meter around variable-cost LLM / Sandbox execution:
const costCr = calculateModelCredits({ model: 'anthropic/claude-sonnet-4', inputTokens: 4200, outputTokens: 1100 })
const res = await ledger.reserve({ accountId, operationId: runId, feature: 'agent_turn', amount: costCr })
try {
  const out = await runInference()
  await ledger.commit({ operationId: res.operationId, settledAmount: costCr })
} catch (err) {
  await ledger.release({ operationId: res.operationId, reason: 'inference_failed' })
  throw err
}`}
      />

      <h2 id="commerce">
        Multi-Driver Commerce, Auth &amp; Affiliates (
        <code>@aisaaskit/kit/commerce</code>)
      </h2>
      <p>
        Mount <code>registerCommerce(app, config)</code> from{' '}
        <code>@aisaaskit/kit/commerce</code> alongside{' '}
        <code>@aisaaskit/kit/billing</code> and <code>@aisaaskit/kit/auth</code> to
        ship global SaaS monetization without hand-rolled webhook state machines:
      </p>
      <ul>
        <li>
          <strong>Stripe, Paddle, Polar.sh &amp; Creem checkout, webhooks &amp; portal:</strong>{' '}
          Support Paddle, Polar.sh &amp; Creem (Merchant of Record global tax
          compliance) and Stripe (Checkout, Customer Billing Portal &amp; Elements
          CSP) behind canonical monotonic subscription transitions, idempotent{' '}
          <code>POST /api/billing/webhook</code> signature verification and
          repeatable one-time credit top-up packs.
        </li>
        <li>
          <strong>Email Magic Link / OTP + Google &amp; GitHub OAuth:</strong>{' '}
          Frictionless passwordless Email Magic Link and 6-digit OTP verification
          paired with one-click Google &amp; GitHub OAuth, zero-flash{' '}
          <code>&lt;AuthProvider&gt;</code> (<code>mp_ui</code> cookie) and
          optional <code>@aisaaskit/kit/auth-bridge</code> adapters for Better
          Auth, Clerk, Supabase and JWTs.
        </li>
        <li>
          <strong>
            Built-in <code>?via=</code> affiliate attribution:
          </strong>{' '}
          First-touch <code>?via=&lt;partner&gt;</code> referral parameters persist
          cleanly into checkout <code>custom_data</code> / metadata and paid webhook
          facts so partner revenue is attributed automatically in AISaaS Console.
        </li>
      </ul>
      <Code
        label="server/commerce.ts"
        code={`import { registerCommerce } from '@aisaaskit/kit/commerce'
import { defineEntitlements } from '@aisaaskit/kit/entitlements'

export const entitlements = defineEntitlements({
  free: { monthlyRuns: 15, maxCostUsdPerRun: 0.04 },
  pro_monthly: { monthlyRuns: 600, maxCostUsdPerRun: 0.25 },
})

registerCommerce(app, {
  projectId: 'my-app',
  plans: [
    {
      id: 'pro_monthly',
      label: 'Pro Monthly',
      mode: 'subscription',
      interval: 'month',
      amountCents: 2900,
      credits: 1000,
      introCredits: 250,
      introWindowDays: 14,
      rolloverCap: 500,
      priceEnvKeys: ['STRIPE_PRO_PRICE_ID', 'PADDLE_PRO_PRICE_ID'],
    },
    {
      id: 'pack_250',
      label: '250 Credits Top-Up',
      mode: 'one_time',
      amountCents: 1000,
      grantsPro: false,
      repeatable: true,
      credits: 250,
      priceEnvKeys: ['STRIPE_PACK_PRICE_ID', 'PADDLE_PACK_PRICE_ID'],
    },
  ],
  hooks,
})`}
      />

      <h2 id="email">
        Lifecycle Email Engine (<code>@aisaaskit/kit/email</code>)
      </h2>
      <p>
        Turn anonymous tool visitors into retained subscribers with{' '}
        <code>@aisaaskit/kit/email</code> on the server and{' '}
        <code>aisaaskit mail</code> / <code>aisaaskit growth email</code> /{' '}
        <code>aisaaskit growth outreach</code> in the CLI:
      </p>
      <ul>
        <li>
          <strong>RFC 8058 one-click unsubscribe &amp; CAN-SPAM compliance:</strong>{' '}
          <code>generateUnsubscribeToken</code> signs stateless HMAC tokens powering{' '}
          <code>List-Unsubscribe</code> and{' '}
          <code>List-Unsubscribe-Post: List-Unsubscribe=One-Click</code> headers
          required by Gmail and Yahoo bulk-sender policies, paired with physical
          postal footer metadata in <code>buildLifecycleEmailTemplate</code>.
        </li>
        <li>
          <strong>4 idempotent lifecycle drip sequences:</strong>{' '}
          <code>createEmailCaptureHandler</code> stores double/single-opt-in D1
          subscribers while <code>runLifecycleDripBatch</code> dispatches{' '}
          <code>welcome</code>, <code>activation_nudge</code>,{' '}
          <code>export_delivery</code> and <code>winback</code> drips via{' '}
          <code>createEmailSender</code> (Resend or webhook drivers) with UTM
          attribution and zero duplicate sends.
        </li>
      </ul>
      <Code
        label="server/email.ts"
        code={`import {
  createEmailCaptureHandler,
  createEmailSender,
  runLifecycleDripBatch,
} from '@aisaaskit/kit/email'

app.post('/api/email/subscribe', createEmailCaptureHandler({ projectId: 'my-app' }))

// Inside Worker scheduled() Cron handler:
await runLifecycleDripBatch({
  db: env.DB,
  sender: createEmailSender({ apiKey: env.RESEND_API_KEY, from: 'team@my-app.com' }),
  sequences: ['welcome', 'activation_nudge', 'export_delivery', 'winback'],
  unsubscribeBaseUrl: 'https://my-app.com/api/email/unsubscribe',
  secret: env.EMAIL_UNSUBSCRIBE_SECRET,
})`}
      />

      <h2>SQL and key-value adapters</h2>
      <p>
        Import factories from <code>@aisaaskit/kit/adapters</code>. A{' '}
        <code>SqlDatabaseAdapter</code> exposes query, first, run and batch
        operations across edge and server runtimes.
      </p>
      <dl>
        {(
          [
            ['Cloudflare D1', 'createCloudflareD1Adapter'],
            ['Node SQLite', 'createNodeSqliteAdapter'],
            ['PostgreSQL', 'createPostgresAdapter'],
            ['MySQL', 'createMysqlAdapter'],
            ['Cloudflare KV', 'createCloudflareKvStore'],
            ['Redis', 'createRedisKvStore'],
          ] as const
        ).map(([db, name]) => (
          <div key={db}>
            <dt>{db}</dt>
            <dd>
              <code>{name}</code>
            </dd>
          </div>
        ))}
      </dl>
      <Code
        label="sessions.ts"
        code={`import { createCloudflareD1Adapter, type D1DatabaseLike }
  from '@aisaaskit/kit/adapters'
import { createSqlAgentSessionStore } from '@aisaaskit/kit/agent'

export function sessions(db: D1DatabaseLike) {
  return createSqlAgentSessionStore(createCloudflareD1Adapter(db))
}`}
      />

      <h2 id="storage">Tenant storage</h2>
      <p>
        Use <code>createCloudflareR2Storage</code> or{' '}
        <code>createS3CompatibleStorage</code> from{' '}
        <code>@aisaaskit/kit/storage</code>. Derive the owner key from a verified
        session and check ownership before reading an object or issuing a signed
        token. For agent files, <code>createSqlWorkspaceFS</code> uses owner-scoped
        SQL records and <code>readBytes</code> restores binary content cleanly.
      </p>
      <Code
        label="storage.ts"
        code={`import { buildOwnerStorageKey, assertOwnerStorageKey }
  from '@aisaaskit/kit/storage'

export function reportKey(owner: string) {
  const key = buildOwnerStorageKey(owner, 'reports', 'report.csv')
  assertOwnerStorageKey(key, owner)
  return key
}`}
      />

      <h2 id="routing">AI Router &amp; dynamic capabilities</h2>
      <p>
        Use <code>createDynamicAiRouter</code> from <code>@aisaaskit/kit/ai</code>{' '}
        and <code>createDynamicAgentCapabilities</code> from{' '}
        <code>@aisaaskit/kit/agent-skills</code> to resolve per-actor model routes,
        Console-registered public Skills, external MCP servers (strictly by{' '}
        <code>auth_secret_name</code>) and Sandbox pricing policies with 60s TTL
        caching and zero-throw local fallback.
      </p>

      <h2 id="mcp-server">Hosted MCP Server</h2>
      <p>
        Expose your app&apos;s tools over Streamable HTTP JSON-RPC 2.0 using{' '}
        <code>createHonoMcpRoute</code> and <code>renderMcpServerCard</code> from{' '}
        <code>@aisaaskit/kit/mcp-server</code>. Handshakes and tool calls emit
        structured telemetry via <code>onTelemetry</code> without polluting tool
        quota metrics, and <code>aisaaskit qa mcp</code> verifies protocol
        compliance end to end.
      </p>
      <Code
        label="server/mcp.ts"
        code={`import { createHonoMcpRoute, renderMcpServerCard } from '@aisaaskit/kit/mcp-server'

export const handleMcp = createHonoMcpRoute({
  name: 'my-app-mcp',
  version: '${version}',
  tools: [/* Zod-validated read/write tools */],
})`}
      />

      <h2 id="tracking">First-party tracking &amp; QA isolation</h2>
      <p>
        Mount the same-origin <code>POST /e</code> collector with{' '}
        <code>createTrackingRoutes</code> from{' '}
        <code>@aisaaskit/kit/tracking</code> and initialize the client with{' '}
        <code>createBrowserTracker</code> / <code>getBrowserTracker</code> from{' '}
        <code>@aisaaskit/kit/browser</code>. Server-side environment bindings
        authoritatively stamp <code>env</code> and <code>project_id</code>, while{' '}
        <code>classifyTraffic</code> and <code>isQaSession</code> automatically
        isolate <code>?utm_source=qa</code>, <code>internal=1</code> and{' '}
        <code>X-AISaaS-QA: 1</code> traffic as <code>is_internal: true</code> so
        Playwright walkthroughs never skew real funnel metrics.
      </p>

      <h2 id="managed-modules">Managed Modules (zero-eject upgrades)</h2>
      <p>
        Four high-risk platform subsystems stay SDK-managed instead of being copied
        into userland code: <code>commerce</code> (
        <code>@aisaaskit/kit/commerce</code>), <code>tracking-server</code> (
        <code>@aisaaskit/kit/tracking</code>), <code>tracking-browser</code> (
        <code>@aisaaskit/kit/browser</code>) and <code>billing-ui</code> (
        <code>@aisaaskit/kit/billing-ui</code>). Keeping them managed lets{' '}
        <code>aisaaskit project upgrade --apply --install --json</code> deliver
        security, webhook and protocol fixes automatically while{' '}
        <code>aisaaskit project verify --json</code> flags shadowed primitives or
        ejected drift.
      </p>
      <Code
        label="Upgrade managed SDK modules"
        code={`aisaaskit project upgrade --dry-run --json
aisaaskit project upgrade --apply --install --json
aisaaskit project verify --json`}
      />

      <h2 id="blocks">Built-in React 19 UI, Extractors &amp; Worker edge SEO/GEO</h2>
      <p>
        In v{version}, all generated templates (<code>tool-first</code>,{' '}
        <code>tool-first --minimal</code> and <code>game-portal</code>) ship on a
        unified{' '}
        <strong>
          React 19 + TypeScript + Vite 6 + Tailwind CSS v4 + shadcn-style UI
          primitives + Hono
        </strong>{' '}
        stack:
      </p>
      <dl>
        <div>
          <dt>Agent, auth &amp; billing primitives</dt>
          <dd>
            Native React <code>&lt;AgentChat /&gt;</code> (refreshed in-place via{' '}
            <code>aisaaskit project add agent --update-ui --json</code>), zero-flash{' '}
            <code>&lt;AuthProvider&gt;</code>, and Tailwind v4 pricing, credit
            balance, upgrade dialog, job progress and feedback primitives.
          </dd>
        </div>
        <div>
          <dt>Worker edge SEO/GEO injection &amp; @aisaaskit/extractors v{version}</dt>
          <dd>
            Build-time React SSR prerendering and Hono edge middleware emit
            canonical tags, Open Graph metadata and JSON-LD (
            <code>buildFaqPageJsonLd</code>, <code>buildPageHeadMeta</code>,{' '}
            <code>renderPageHeadHtml</code>) before the first byte reaches AI
            crawlers. Pass <code>--with extractors</code> (or install{' '}
            <code>@aisaaskit/extractors@{version}</code>) to ingest video,
            transcripts, social comments and web pages.
          </dd>
        </div>
      </dl>

      <FaqAccordion
        id="kit-faq"
        heading="TypeScript SDK, Billing & Cost Guardrails FAQ"
        items={DOCS_KIT_FAQ}
      />
    </DocsLayout>
  )
}
