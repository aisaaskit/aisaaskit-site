import { registerCommerce } from './commerce'
import { KIT_CHECKOUT_CSP, resolveTargetEnv } from './kit.js'
import { registerWorkspace, enabled, event } from './workspace'
import { tracking } from '../shared/tracking'
import { Hono } from 'hono'
import {
  createDashboardPaymentFactForwarder,
  type DashboardPaymentFactForwarder,
  type ServiceBindingFetcher,
} from '@aisaaskit/kit/analytics'
import { AnalyzeInputSchema } from '../shared/schemas.js'
import { analyzeTool } from './actions/analyzeTool.js'
import { classifyTraffic, createCollectHandler } from '@aisaaskit/kit/tracking'

interface Statement {
  bind(...values: unknown[]): Statement
  run(): Promise<unknown>
  all(): Promise<{ results: unknown[] }>
  first<T>(): Promise<T | null>
}
export interface EnvBindings {
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  PADDLE_ENV?: string
  PADDLE_API_KEY?: string
  PADDLE_WEBHOOK_SECRET?: string
  PADDLE_PRICE_ID?: string
  PADDLE_MONTHLY_PRICE_ID?: string
  PADDLE_LIFETIME_PRICE_ID?: string
  PADDLE_CLIENT_TOKEN?: string
  ENVIRONMENT?: string
  ROBOTS_NOINDEX?: string
  AISAAS_PROJECT_ID?: string
  AISAAS_DASHBOARD_URL?: string
  AISAAS_DASHBOARD_TOKEN?: string
  DASHBOARD_API_TOKEN?: string
  DASHBOARD?: ServiceBindingFetcher
  DB: {
    prepare(query: string): Statement
    batch(statements: Statement[]): Promise<unknown>
  }
  ASSETS?: {
    fetch(request: Request): Promise<Response>
  }
}

export { resolveTargetEnv }

export function createPaymentFactForwarder(
  env: EnvBindings,
): DashboardPaymentFactForwarder | null {
  const token = env.AISAAS_DASHBOARD_TOKEN ?? env.DASHBOARD_API_TOKEN
  const baseUrl = env.AISAAS_DASHBOARD_URL
  if (!token || (!env.DASHBOARD && !baseUrl)) return null
  return createDashboardPaymentFactForwarder({
    baseUrl,
    projectId: env.AISAAS_PROJECT_ID ?? 'aisaaskit',
    env: resolveTargetEnv(env.ENVIRONMENT),
    token,
    serviceBinding: env.DASHBOARD,
  })
}

export const app = new Hono<{ Bindings: EnvBindings }>()

function isSandboxNoindex(c: {
  env?: EnvBindings
  req: { url: string }
}): boolean {
  if (c.env?.ENVIRONMENT === 'sandbox' || c.env?.ROBOTS_NOINDEX === 'true')
    return true
  try {
    return new URL(c.req.url).hostname.endsWith('.workers.dev')
  } catch {
    return false
  }
}

function needsCheckoutCsp(pathname: string): boolean {
  return (
    pathname === '/billing' ||
    pathname === '/billing/' ||
    pathname === '/pricing' ||
    pathname === '/pricing/' ||
    pathname.startsWith('/api/billing/')
  )
}

app.use('*', async (c, next) => {
  await next()
  if (isSandboxNoindex(c)) {
    c.header('X-Robots-Tag', 'noindex, nofollow')
  }
  try {
    if (needsCheckoutCsp(new URL(c.req.url).pathname)) {
      c.header('Content-Security-Policy', KIT_CHECKOUT_CSP)
    }
  } catch {
    // Ignore malformed URLs
  }
})

registerWorkspace(app)
registerCommerce(app)

app.get('/favicon.ico', (c) => c.redirect('/favicon.svg', 301))

app.get('/robots.txt', async (c) => {
  if (isSandboxNoindex(c)) {
    return c.text('User-agent: *\nDisallow: /\n', 200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
    })
  }
  if (c.env?.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw)
  }
  return c.text('User-agent: *\nAllow: /\n')
})

app.get('/api/qa/counts', async (c) => {
  if (
    c.env.ENVIRONMENT !== 'local' ||
    !['127.0.0.1', 'localhost'].includes(new URL(c.req.url).hostname)
  )
    return c.notFound()
  const visitor = c.req.header('x-visitor-id') ?? null
  const { results } = await c.env.DB.prepare(
    'SELECT event_name AS name,count(*) AS count FROM first_party_events WHERE is_internal=1 AND (? IS NULL OR visitor_id=?) GROUP BY event_name ORDER BY min(rowid)',
  )
    .bind(visitor, visitor)
    .all()
  return c.json(results)
})

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    service: 'aisaaskit',
    env: c.env?.ENVIRONMENT ?? 'local',
    noindex: isSandboxNoindex(c),
    timestamp: new Date().toISOString(),
  })
})

app.post('/api/tool/analyze', async (c) => {
  const startedAt = Date.now()
  let rawBody: unknown
  try {
    rawBody = await c.req.json()
  } catch {
    return c.json({ ok: false, error: 'Invalid JSON body' }, 400)
  }

  const parsed = AnalyzeInputSchema.safeParse(rawBody)
  if (!parsed.success) {
    return c.json(
      {
        ok: false,
        error: 'Validation failed',
        issues: parsed.error.issues,
      },
      400,
    )
  }

  const operationId = `op-${crypto.randomUUID().slice(0, 12)}`
  const execution = await analyzeTool.execute(
    {
      requestId: c.req.header('x-request-id') ?? crypto.randomUUID(),
      operationId,
    },
    parsed.data,
  )
  const result = execution.data
  const durationMs = Date.now() - startedAt
  const traffic = classifyTraffic(
    c.req.raw,
    {
      event_name: 'tool_generated',
      visitor_id: c.req.header('x-visitor-id') ?? 'anon',
      path: '/api/tool/analyze',
      props: {},
    },
  )

  if (!c.env?.DB) return c.json({ error: 'Database unavailable' }, 503)
  {
    const analysis = c.env.DB.prepare(
      'INSERT INTO analyses (id, operation_id, actor_key, mode, score, word_count, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    ).bind(
      crypto.randomUUID(),
      operationId,
      traffic.is_internal ? 'qa-internal' : 'anon',
      parsed.data.mode,
      result.score,
      result.word_count,
      result.generated_at,
    )
    const statements = [analysis]
    if (enabled('analytics'))
      statements.push(
        event(c, 'tool_started', { mode: parsed.data.mode }),
        event(c, 'tool_generated', { durationMs, score: result.score }),
      )
    await c.env.DB.batch(statements)
  }

  return c.json({
    ok: true,
    data: result,
    meta: {
      duration_ms: durationMs,
      events: enabled('analytics') ? ['tool_started', 'tool_generated'] : [],
      is_internal: traffic.is_internal,
    },
  })
})

// Same-origin first-party event collector (Section 3.5); env/project are stamped server-side by kit
const collectEvents = createCollectHandler({
  projectId: 'aisaaskit',
  events: tracking.events,
  enabled: () => enabled('analytics'),
  requireDatabase: true,
})
app.post('/e', collectEvents)
app.post('/api/events', collectEvents)

app.all('*', async (c) => {
  if (c.env?.ASSETS) {
    const assetRes = await c.env.ASSETS.fetch(c.req.raw)
    return new Response(assetRes.body, assetRes)
  }
  return c.text('Not Found', 404)
})

export default app
