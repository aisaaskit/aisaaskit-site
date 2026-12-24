import React from 'react'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { version } from '../../data/landing.js'

export function DocsKitPage() {
  return (
    <DocsLayout
      description="Portable Web-Standard TypeScript runtime with swappable SQL, R2/S3 storage, AI routing, Hosted MCP, first-party tracking, React 19 UI primitives and edge SEO/GEO."
      illustration={{
        src: '/img/portable-runtime.webp',
        alt: 'Isometric illustration of a Web-Standard motherboard with swappable SQL, object storage, AI router and security modules',
        caption:
          'Hot-swappable SQL, storage, AI router, Hosted MCP and identity adapters behind one portable Web-Standard runtime.',
      }}
    >
      <AnswerCard
        id="kit-short-answer"
        variant="capsule"
        eyebrow="Short answer · TypeScript SDK"
        heading="Portable Cloudflare Workers + D1 AI SaaS runtime"
        leadLabel="Short answer:"
        summary="@aisaaskit/kit is a Web-Standard TypeScript SDK for building multi-tenant AI SaaS on Cloudflare Workers, D1 and R2 (plus swappable PostgreSQL, MySQL, Node SQLite and S3 adapters). It bundles verified Paddle & Stripe webhook billing, defineEntitlements quotas, dynamic multi-gateway AI routing with per-run maxCostUsd guardrails, Hosted MCP, first-party /e tracking and React 19 SSR edge SEO/GEO injection."
      />
      <Code code="npm i @aisaaskit/kit @aisaaskit/core" />
      <p>
        <code>@aisaaskit/kit</code> is built on portable Web-Standard{' '}
        <code>Request</code>/<code>Response</code> handlers and swappable storage
        adapters. Cloudflare Workers is the first-class built-in deployment adapter
        today, while the same application and agent code runs in Node.js or
        containers and is structured so additional deployment adapters (such as
        Vercel) can plug into the same contract without rewriting business logic.
      </p>

      <h2>SQL and key-value adapters</h2>
      <p>
        Import factories from <code>@aisaaskit/kit/adapters</code>. A{' '}
        <code>SqlDatabaseAdapter</code> exposes query, first and run operations. A
        Durable Object using SQLite needs a bridge to that interface.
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
        session. Check ownership before reading an object or issuing a signed token.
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
      <p>
        For agent files, <code>createSqlWorkspaceFS</code> uses owner-scoped SQL
        records and <code>readBytes</code> restores binary content without a column
        migration. Choose the <a href="/playground">D1 SQL preset</a> to require a
        database binding.
      </p>

      <h2 id="routing">AI Router &amp; dynamic capabilities</h2>
      <p>
        Use <code>createDynamicAiRouter</code> from <code>@aisaaskit/kit/ai</code>{' '}
        and <code>createDynamicAgentCapabilities</code> from{' '}
        <code>@aisaaskit/kit/agent-skills</code> to resolve per-actor model routes,
        Console-registered public Skills, external MCP servers (by{' '}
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
        browser walkthroughs never skew real funnel metrics.
      </p>
      <Code
        label="tracking.ts"
        code={`import { createTrackingRoutes } from '@aisaaskit/kit/tracking'
import { tracking } from '../shared/tracking'

export function mountTracking(app: Hono) {
  createTrackingRoutes(app, {
    projectId: 'my-app',
    events: tracking.events,
  })
}`}
      />

      <h2 id="managed-modules">Managed Modules (zero-eject upgrades)</h2>
      <p>
        Four high-risk platform subsystems can stay SDK-managed instead of being
        copied into userland code: <code>commerce</code> (
        <code>@aisaaskit/kit/commerce</code>), <code>tracking-server</code> (
        <code>@aisaaskit/kit/tracking</code>), <code>tracking-browser</code> (
        <code>@aisaaskit/kit/browser</code>) and <code>billing-ui</code> (
        <code>@aisaaskit/kit/billing-ui</code>). Keeping them managed lets{' '}
        <code>aisaaskit project upgrade --apply --json</code> deliver security,
        webhook and protocol fixes automatically.{' '}
        <code>aisaaskit project verify --json</code> audits managed status and flags
        shadowed primitives or ejected drift.
      </p>
      <Code
        label="Upgrade managed SDK modules"
        code={`aisaaskit project upgrade --dry-run --json
aisaaskit project upgrade --apply --install --json
aisaaskit project verify --json`}
      />

      <h2 id="blocks">Built-in React 19 UI &amp; Worker edge SEO/GEO</h2>
      <p>
        In v{version} (the v0.3 release line), all generated templates (
        <code>tool-first</code>, <code>tool-first --minimal</code> and{' '}
        <code>game-portal</code>) use a unified{' '}
        <strong>
          React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn-style UI
          primitives + Hono
        </strong>{' '}
        stack with zero vanilla DOM shims:
      </p>
      <dl>
        <div>
          <dt>Agent, auth &amp; billing primitives</dt>
          <dd>
            Native React <code>&lt;AgentChat /&gt;</code> (
            <code>web/src/components/AgentChat.tsx</code> +{' '}
            <code>CopilotPage.tsx</code>, refreshed in-place via{' '}
            <code>aisaaskit project add agent --update-ui --json</code> without
            touching <code>server/agent.ts</code>), zero-flash{' '}
            <code>&lt;AuthProvider&gt;</code> backed by the <code>mp_ui</code>{' '}
            cookie and <code>localStorage</code>, plus Tailwind v4 + shadcn-style
            pricing, quota, upgrade dialog, job progress and feedback primitives.
          </dd>
        </div>
        <div>
          <dt>Worker edge SEO/GEO injection &amp; SSR prerendering</dt>
          <dd>
            Build-time React SSR prerendering and Hono edge middleware emit
            canonical tags, Open Graph metadata and JSON-LD (including{' '}
            <code>FAQPage</code> via <code>buildFaqPageJsonLd</code>,{' '}
            <code>buildPageHeadMeta</code> and <code>renderPageHeadHtml</code>)
            before the first byte reaches crawlers and answer engines.
          </dd>
        </div>
      </dl>

      <h2 id="billing-guardrails">
        Multi-tenant Paddle &amp; Stripe billing + AI cost guardrails
      </h2>
      <p>
        Use <code>@aisaaskit/kit/auth</code> for session and API-key utilities or{' '}
        <code>@aisaaskit/kit/auth-bridge</code> for verified Better Auth, Clerk,
        Supabase and JWT identities. In <code>@aisaaskit/kit/billing</code> and{' '}
        <code>@aisaaskit/kit/commerce</code>, verify Paddle or Stripe webhook
        signatures idempotently into Cloudflare D1 (or PostgreSQL/MySQL) before
        granting access, and enforce per-plan seat or usage quotas with{' '}
        <code>defineEntitlements</code> from{' '}
        <code>@aisaaskit/kit/entitlements</code>. Pair plan quotas with{' '}
        <code>maxCostUsd</code> and <code>maxSteps</code> inside{' '}
        <code>createAgentLoop</code> plus dynamic model routing in{' '}
        <code>createDynamicAiRouter</code> so a single tenant cannot trigger
        unbounded LLM or sandbox spend on Cloudflare Workers.
      </p>
      <Code
        label="billing-guardrails.ts"
        code={`import { defineEntitlements } from '@aisaaskit/kit/entitlements'
import { createDynamicAiRouter } from '@aisaaskit/kit/ai'

export const plans = defineEntitlements({
  free: { monthlyRuns: 20, maxCostUsdPerRun: 0.05 },
  pro: { monthlyRuns: 500, maxCostUsdPerRun: 0.25 },
})

export const router = createDynamicAiRouter({
  projectId: 'my-app',
  env: 'production',
  fallbackModel: 'gpt-4o-mini',
})`}
      />
      <p>
        Pass <code>--with extractors</code> to <code>project init</code> (or install{' '}
        <code>@aisaaskit/extractors</code>) to ingest video, transcripts, comments
        and web pages, or pass <code>--template game-portal</code> for HTML5 portals
        alongside <code>@aisaaskit/plugin-game</code>.
      </p>
    </DocsLayout>
  )
}
