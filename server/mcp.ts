import { z } from 'zod'
import {
  createHonoMcpRoute,
  renderMcpServerCard,
  type McpServerConfig,
} from '@aisaaskit/agent/mcp-server'
import {
  forwardEventsToDashboard,
  type ServiceBindingFetcher,
} from '@aisaaskit/kit/analytics'
import { classifyTraffic, normalizeRuntimeEnv } from '@aisaaskit/kit/tracking'
import { build } from '../shared/builder.js'
import { faq, links, packages, skills, version } from '../web/src/data/landing.js'
import { AUDIT_FAQ } from '../web/src/pages/AuditPage.js'
import { PRICING_FAQ } from '../web/src/pages/PricingPage.js'

export interface McpEnvBindings {
  ENVIRONMENT?: string
  AISAAS_DASHBOARD_URL?: string
  AISAAS_DASHBOARD_TOKEN?: string
  DASHBOARD_API_TOKEN?: string
  DASHBOARD?: ServiceBindingFetcher
}

const CAPABILITY_INDEX = [
  {
    title: 'Hybrid Credits Ledger & FinOps Margin Governance (@aisaaskit/kit/credits)',
    url: 'https://aisaaskit.app/docs/kit#credits',
    summary:
      'D1-native portable Hybrid Credits Ledger: 2-phase atomic reserve/commit/release, FIFO expiring subscription grants + non-expiring top-up packs, 14-day refund-window introCredits, pro-rata refund clawbacks, credits-governance monotonic pricing-ladder gates and aisaaskit qa billing.',
    kind: 'page' as const,
  },
  {
    title: 'Multi-Driver Commerce, Auth & Affiliates (@aisaaskit/kit/commerce)',
    url: 'https://aisaaskit.app/docs/kit#commerce',
    summary:
      'Managed Stripe, Paddle, Polar.sh & Creem checkout, customer billing portal and idempotent webhooks (/api/billing/webhook), Email Magic Link/OTP + Google & GitHub OAuth sign-in, and ?via= affiliate attribution.',
    kind: 'page' as const,
  },
  {
    title: 'Lifecycle Email Engine & Outreach (@aisaaskit/kit/email, aisaaskit mail, growth email/outreach)',
    url: 'https://aisaaskit.app/docs/kit#email',
    summary:
      'RFC 8058 one-click List-Unsubscribe-Post headers, CAN-SPAM compliant templates, 4 idempotent lifecycle drip sequences (welcome, activation_nudge, export_delivery, winback), zero-secret Vault Gmail CLI (aisaaskit mail) and AI-citation outreach.',
    kind: 'page' as const,
  },
  {
    title: 'Karpathy Opportunity Wiki, Encrypted Vault & 2026 GEO Matrix',
    url: 'https://aisaaskit.app/docs/growth#geo-matrix',
    summary:
      'aisaaskit wiki (+ wiki eval Train/Holdout benchmarks), Console Encrypted Vault & collectors (console cred, console collector), non-cannibalizing keyword clustering (growth keyword-expand), live HTTP + GSC/OpenSEO matrix (growth seo-matrix), autonomous growth geo-evolve and zero-install npx aisaaskit qa seo.',
    kind: 'page' as const,
  },
  {
    title: 'Open-Core SDK ($0 forever) & AISaaS Console Cloud Pricing',
    url: 'https://aisaaskit.app/pricing',
    summary:
      'MIT Open-Core SDK, CLI & 14 pure aisaaskit-* skills ($0 forever, including unlimited local qa seo, qa walkthrough --browser, project verify & deploy) plus Console Cloud tiers: Hobby ($0/mo, 2 apps, 50k events, 20 welcome Patrol Credits one-time for Rubric v5 SEO/GEO static patrols), Pro Indie ($29/mo, 5 apps, 500k events, 1P /e funnels, 4-layer AI cost ledger, scheduled Rubric v5 SEO/GEO static patrols & 250 Patrol cr/mo; Managed Cloud Playwright & 4-engine prompt tracking on roadmap), Studio Fleet ($99/mo, 25 apps, 5 seats RBAC, BYO Runner self-hosted patrol daemon — Managed GitHub App PR workflow on roadmap, statistical experiments & Karpathy Opportunity Radar), Enterprise/Self-Hosted ($399/mo), Patrol & Eval Credit Packs ($10 / 250 cr, never expire) and Vertical Production Blueprints ($149–$299, private GitHub repo access granted within 24 hours).',
    kind: 'page' as const,
  },
]

const DOC_INDEX = [
  ...links.map((l) => ({
    title: l.title,
    url: `https://aisaaskit.app${l.href}`,
    summary: l.description,
    kind: 'page' as const,
  })),
  ...CAPABILITY_INDEX,
  ...skills.map(([name, level, desc]) => ({
    title: `${name} (${level})`,
    url: 'https://aisaaskit.app/docs/workflows#skills-matrix',
    summary: desc,
    kind: 'skill' as const,
  })),
  ...faq.map((item) => ({
    title: item.question,
    url: 'https://aisaaskit.app/#faq',
    summary: item.answer,
    kind: 'faq' as const,
  })),
  ...PRICING_FAQ.map((item) => ({
    title: item.question,
    url: 'https://aisaaskit.app/pricing#pricing-faq',
    summary: item.answer,
    kind: 'faq' as const,
  })),
  ...AUDIT_FAQ.map((item) => ({
    title: item.question,
    url: 'https://aisaaskit.app/audit#audit-faq',
    summary: item.answer,
    kind: 'faq' as const,
  })),
]

const searchDocsInput = z.object({
  query: z.string().trim().min(1).max(120),
  limit: z.number().int().min(1).max(15).optional(),
})

const generateSetupInput = z.object({
  project: z.string().trim().min(1).max(40).default('my-app'),
  sandbox: z.boolean().default(false),
  sandboxProvider: z.enum(['auto', 'e2b', 'cloudflare', 'http']).default('auto'),
  storage: z.enum(['r2', 'd1', 'memory']).default('r2'),
  maxSteps: z.number().int().min(1).max(50).default(10),
  maxCostUsd: z.number().min(0.01).max(10).default(0.25),
  includeRelease: z.boolean().default(false),
})

export const aisaaskitMcpConfig: McpServerConfig<McpEnvBindings> = {
  name: 'aisaaskit-docs',
  version,
  title: 'AISaaS Kit Documentation & Scaffolder MCP',
  description: `Read-only MCP server for searching AISaaS Kit v${version} documentation, Hybrid Credits/Commerce/Email/GEO capabilities, published npm packages, all 14 official L0–L2 aisaaskit-* skills, and generating verified tool-first agent setup commands.`,
  websiteUrl: 'https://aisaaskit.app',
  docsUrl: 'https://aisaaskit.app/docs',
  endpoint: 'https://aisaaskit.app/mcp',
  instructions:
    'Use search_docs to find CLI/SDK guidance (including Hybrid Credits, Stripe/Paddle/Polar.sh/Creem commerce, Google & GitHub OAuth, RFC 8058 lifecycle email, Opportunity Wiki, Encrypted Vault, GEO matrix, aisaaskit next / meta next and pricing), list_packages to inspect published npm modules and all 14 official L0–L2 aisaaskit-* skills, or generate_agent_setup to produce safe one-command-per-line setup scripts.',
  tools: [
    {
      name: 'search_docs',
      description: 'Search AISaaS Kit docs pages, commercial capabilities, 14 official L0–L2 skills, pricing and FAQs by keyword.',
      access: 'public',
      inputSchema: {
        type: 'object',
        required: ['query'],
        properties: {
          query: {
            type: 'string',
            description: 'Keyword or phrase to search across AISaaS Kit docs, skills and FAQs',
          },
          limit: {
            type: 'integer',
            minimum: 1,
            maximum: 15,
            description: 'Maximum results to return (default 6)',
          },
        },
      },
      annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
      execute: async (args) => {
        const parsedRes = searchDocsInput.safeParse(args)
        if (!parsedRes.success) {
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: `Invalid search_docs arguments: ${parsedRes.error.issues[0]?.message ?? 'query is required'}`,
              },
            ],
          }
        }
        const parsed = parsedRes.data
        const terms = parsed.query.toLowerCase().split(/\s+/).filter(Boolean)
        const scored = DOC_INDEX.map((entry) => {
          const hay = `${entry.title} ${entry.summary} ${entry.url}`.toLowerCase()
          const hits = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0)
          return { entry, hits }
        })
          .filter((s) => s.hits > 0)
          .sort((a, b) => b.hits - a.hits)
          .slice(0, parsed.limit ?? 6)
          .map((s) => s.entry)

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(
                { version, query: parsed.query, count: scored.length, results: scored },
                null,
                2,
              ),
            },
          ],
          structuredContent: { version, query: parsed.query, count: scored.length, results: scored },
        }
      },
    },
    {
      name: 'list_packages',
      description: 'List published AISaaS Kit npm packages and all 14 official L0–L2 aisaaskit-* coding-agent skills.',
      access: 'public',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
      execute: async () => {
        const payload = {
          version,
          packages,
          skills: skills.map(([name, level, summary]) => ({ name, level, summary })),
        }
        return {
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
        }
      },
    },
    {
      name: 'generate_agent_setup',
      description:
        'Generate verified one-command-per-line CLI setup commands and server/agent.ts snippets for a tool-first app.',
      access: 'public',
      inputSchema: {
        type: 'object',
        properties: {
          project: { type: 'string', description: 'Lowercase hyphenated project slug (default: my-app)' },
          sandbox: { type: 'boolean', description: 'Include isolated sandbox shell tools (default: false)' },
          sandboxProvider: {
            type: 'string',
            enum: ['auto', 'e2b', 'cloudflare', 'http'],
            description: 'Sandbox runtime adapter (default: auto)',
          },
          storage: {
            type: 'string',
            enum: ['r2', 'd1', 'memory'],
            description: 'WorkspaceFS backend (default: r2)',
          },
          maxSteps: { type: 'integer', minimum: 1, maximum: 50 },
          maxCostUsd: { type: 'number', minimum: 0.01, maximum: 10 },
          includeRelease: { type: 'boolean' },
        },
      },
      annotations: { readOnlyHint: true, openWorldHint: false, idempotentHint: true },
      execute: async (args) => {
        const parsedRes = generateSetupInput.safeParse(args)
        if (!parsedRes.success) {
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: `Invalid generate_agent_setup arguments: ${parsedRes.error.issues[0]?.message ?? 'invalid input'}`,
              },
            ],
          }
        }
        const parsed = parsedRes.data
        let out: ReturnType<typeof build>
        try {
          out = build(
            parsed.project,
            parsed.sandbox,
            parsed.maxSteps,
            parsed.maxCostUsd,
            parsed.includeRelease,
            parsed.storage,
            parsed.sandboxProvider,
          )
        } catch (err) {
          return {
            isError: true,
            content: [
              {
                type: 'text',
                text: err instanceof Error ? err.message : String(err),
              },
            ],
          }
        }
        const payload = { version, ...out }
        return {
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
        }
      },
    },
  ],
  resources: [
    {
      uri: 'https://aisaaskit.app/SKILL.md',
      name: 'AISaaS Kit Coding Agent SKILL.md',
      description: `Primary machine-readable workflow guide for coding agents using aisaaskit v${version}.`,
      mimeType: 'text/markdown',
    },
    {
      uri: 'https://aisaaskit.app/llms.txt',
      name: 'AISaaS Kit llms.txt',
      description: 'Concise documentation index for LLMs and answer engines.',
      mimeType: 'text/plain',
    },
  ],
  onTelemetry: async (event, ctx) => {
    const env = ctx.runtime
    const token = (env?.AISAAS_DASHBOARD_TOKEN ?? env?.DASHBOARD_API_TOKEN ?? '').trim()
    if (!token || (!env?.DASHBOARD && !env?.AISAAS_DASHBOARD_URL)) return
    const targetEnv = normalizeRuntimeEnv(env.ENVIRONMENT)
    const eventName = event.kind === 'handshake' ? 'mcp_handshake' : 'mcp_tool_call'
    const actor =
      event.kind === 'tool_call' && event.actorKey ? event.actorKey : `mcp:${event.requestId}`
    const qa = classifyTraffic(ctx.request, { visitor_id: actor })
    const work = forwardEventsToDashboard(
      [
        {
          schema_version: '1',
          event_id: `mcp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
          project_id: 'aisaaskit',
          env: targetEnv,
          event_name: eventName,
          path: '/mcp',
          actor_key: actor,
          visitor_id: actor,
          is_internal: qa.is_internal,
          traffic: qa.traffic,
          occurred_at: new Date().toISOString(),
          props: {
            channel: 'mcp',
            kind: event.kind,
            ok: event.ok,
            status: event.status,
            latency_ms: event.latencyMs,
            ...(event.kind === 'tool_call'
              ? { tool_name: event.tool, is_error: event.isError, auth_mode: event.authMode }
              : { method: event.method, protocol_version: event.protocolVersion ?? null }),
          },
        },
      ],
      {
        projectId: 'aisaaskit',
        env: targetEnv,
        token,
        ...(env.AISAAS_DASHBOARD_URL ? { dashboardUrl: env.AISAAS_DASHBOARD_URL } : {}),
        ...(env.DASHBOARD ? { serviceBinding: env.DASHBOARD } : {}),
      },
    ).catch(() => undefined)
    ctx.executionCtx?.waitUntil?.(work)
  },
}

export const handleMcpRequest = createHonoMcpRoute<McpEnvBindings>(aisaaskitMcpConfig)

export function getMcpServerCard() {
  return renderMcpServerCard({
    name: aisaaskitMcpConfig.name,
    version,
    title: aisaaskitMcpConfig.title,
    description: aisaaskitMcpConfig.description,
    endpoint: 'https://aisaaskit.app/mcp',
    websiteUrl: 'https://aisaaskit.app',
    docsUrl: 'https://aisaaskit.app/docs',
    tools: aisaaskitMcpConfig.tools.map((t) => ({
      name: t.name,
      description: t.description,
      access: t.access ?? 'public',
    })),
  })
}
