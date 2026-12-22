import type { Context, Hono } from 'hono'
import { getCookie, setCookie } from 'hono/cookie'
import { z } from 'zod'
import type { FirstPartyEvent } from '@aisaaskit/core'
import { createDashboardEventForwarder } from '@aisaaskit/kit/analytics'
import type { EnvBindings } from './index'
import { resolveTargetEnv } from './kit.js'
import { handleAuthLogout, handleAuthStatus } from './commerce'
import { tracking, type TrackingEventName } from '../shared/tracking'
import { classifyTraffic } from '@aisaaskit/kit/tracking'
import config from '../aisaas.config'
import { AnalyzeInputSchema } from '../shared/schemas'
import { runAnalysis } from './services/analyzer'

type Bindings = { Bindings: EnvBindings }
type RequestContext = Context<Bindings>
export const enabled = (name: string) =>
  (config.capabilities as readonly string[]).includes(name)
const uuid = z.string().uuid()
const visitorIdSchema = z.union([
  uuid,
  z.string().regex(/^v_[0-9a-zA-Z_-]{8,64}$/),
])
const digest = async (value: string) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)),
    ),
    (n) => n.toString(16).padStart(2, '0'),
  ).join('')
function local(c: RequestContext) {
  return (
    c.env.ENVIRONMENT === 'local' &&
    ['localhost', '127.0.0.1'].includes(new URL(c.req.url).hostname)
  )
}

export function event(
  c: RequestContext,
  name: TrackingEventName,
  props = {},
  id: string = crypto.randomUUID(),
  visitorId = c.req.header('x-visitor-id'),
) {
  const visitor = visitorIdSchema.safeParse(visitorId)
  const visitor_id = visitor.success
    ? visitor.data
    : 'ephemeral-' + crypto.randomUUID()
  const traffic = classifyTraffic(
    c.req.raw,
    {
      event_name: name,
      visitor_id,
      path: '/',
      props,
    },
  )
  const parsedProps = tracking.events[name].properties.parse(props)
  const occurredAt = new Date().toISOString()
  const statement = c.env.DB.prepare(
    'INSERT OR IGNORE INTO first_party_events(event_id,event_name,visitor_id,path,is_internal,traffic,props_json,occurred_at) VALUES(?,?,?,?,?,?,?,?)',
  ).bind(
    id,
    name,
    visitor_id,
    c.req.path,
    +traffic.is_internal,
    traffic.traffic,
    JSON.stringify(parsedProps),
    occurredAt,
  )

  try {
    const dashboardToken =
      c.env?.AISAAS_DASHBOARD_TOKEN ?? c.env?.DASHBOARD_API_TOKEN
    const dashboardBaseUrl = c.env?.AISAAS_DASHBOARD_URL
    if (dashboardToken && (c.env?.DASHBOARD || dashboardBaseUrl)) {
      const envName = resolveTargetEnv(c.env?.ENVIRONMENT)
      const projectId = c.env?.AISAAS_PROJECT_ID ?? 'aisaaskit'
      const forwarder = createDashboardEventForwarder({
        baseUrl: dashboardBaseUrl,
        projectId,
        env: envName,
        token: dashboardToken,
        serviceBinding: c.env?.DASHBOARD,
      })
      const forwardedEvent: FirstPartyEvent = {
        event_id: id,
        project_id: projectId,
        env: envName,
        event_name: name,
        occurred_at: occurredAt,
        actor_key: `anon:${visitor_id}`,
        visitor_id,
        path: c.req.path,
        is_internal: traffic.is_internal,
        traffic: traffic.traffic,
        schema_version: '1.0.0',
        props: parsedProps as Record<string, unknown>,
      }
      let execCtx: { waitUntil?(promise: Promise<unknown>): void } | undefined
      try {
        execCtx = c.executionCtx
      } catch {
        execCtx = undefined
      }
      void forwarder
        .forwardInBackground(execCtx, [forwardedEvent])
        .catch(() => undefined)
    }
  } catch {
    // Best-effort Dashboard forwarding must never throw in tests or unconfigured envs
  }

  return statement
}

async function current(c: RequestContext) {
  const token = getCookie(c, 'mp')
  if (!token) return null
  return c.env.DB.prepare(
    'SELECT a.id,a.pro FROM accounts a JOIN sessions s ON a.id=s.account WHERE s.id=? AND s.expires>?',
  )
    .bind(await digest(token), Date.now())
    .first<{ id: string; pro: number }>()
}

async function access(c: RequestContext, register: boolean) {
  if (!local(c)) return c.json({ error: 'Local test accounts only' }, 403)
  const key = register
    ? crypto.randomUUID()
    : (await c.req.json().catch(() => null))?.key
  if (!uuid.safeParse(key).success) return c.json({ error: 'Invalid key' }, 401)
  const db = c.env.DB
  const id = await digest(key)
  if (
    !register &&
    !(await db.prepare('SELECT id FROM accounts WHERE id=?').bind(id).first())
  )
    return c.json({ error: 'Invalid key' }, 401)
  const token = crypto.randomUUID()
  const statements = [
    db
      .prepare('INSERT INTO sessions(id,account,expires) VALUES(?,?,?)')
      .bind(await digest(token), id, Date.now() + 86400000),
  ]
  if (register)
    statements.unshift(
      db.prepare('INSERT INTO accounts(id) VALUES(?)').bind(id),
    )
  if (enabled('analytics')) statements.push(event(c, 'signed_in'))
  await db.batch(statements)
  setCookie(c, 'mp', token, {
    httpOnly: true,
    sameSite: 'Strict',
    path: '/',
    maxAge: 86400,
    secure: c.req.url.startsWith('https:'),
  })
  return c.json({ key: register ? key : undefined })
}

export function registerWorkspace(app: Hono<Bindings>) {
  app.use('/api/*', async (c, next) => {
    const path = c.req.path
    if (
      path.startsWith('/api/auth/') &&
      path !== '/api/auth/status' &&
      !enabled('auth')
    )
      return c.notFound()
    const isSandboxRehearsalPath =
      path === '/api/billing/sandbox-activate' ||
      path === '/api/billing/sandbox-refund'
    if (
      path.startsWith('/api/billing/') &&
      path !== '/api/billing/config' &&
      !(isSandboxRehearsalPath && c.env.ENVIRONMENT === 'production') &&
      (!enabled('auth') || !enabled('billing'))
    )
      return c.notFound()
    if (
      path.startsWith('/api/auth/') ||
      path.startsWith('/api/billing/') ||
      path.startsWith('/api/account/')
    ) {
      c.header('Cache-Control', 'no-store')
      if (
        (c.req.method === 'POST' || c.req.method === 'PATCH') &&
        path !== '/api/billing/webhook' &&
        c.req.header('origin') !== new URL(c.req.url).origin
      )
        return c.json({ error: 'Origin mismatch' }, 403)
    }
    await next()
  })
  app.get('/api/auth/status', handleAuthStatus)
  app.post('/api/auth/register', (c) => access(c, true))
  app.post('/api/auth/login', (c) => access(c, false))
  app.post('/api/auth/logout', handleAuthLogout)
  app.post('/api/billing/demo', async (c) => {
    if (!local(c)) return c.json({ error: 'Only available locally' }, 403)
    const user = await current(c)
    if (!user) return c.json({ error: 'Authentication required' }, 401)
    const db = c.env.DB
    const statements = [
      db
        .prepare(
          'INSERT OR IGNORE INTO demo_orders(account,created) VALUES(?,?)',
        )
        .bind(user.id, Date.now()),
      db.prepare('UPDATE accounts SET pro=1 WHERE id=?').bind(user.id),
    ]
    if (enabled('analytics'))
      statements.push(
        event(c, 'upgrade_intent', { placement: 'local' }),
        event(c, 'demo_paid', {}, 'demo-' + user.id),
      )
    await db.batch(statements)
    return c.json({ ok: true })
  })
  app.post('/api/billing/export', async (c) => {
    if (!(await current(c))?.pro) return c.json({ error: 'Pro required' }, 403)
    const parsed = AnalyzeInputSchema.safeParse(
      await c.req.json().catch(() => null),
    )
    if (!parsed.success)
      return c.json({ error: 'Analyze some text first' }, 400)
    const report = runAnalysis(parsed.data, crypto.randomUUID())
    if (enabled('analytics')) await event(c, 'csv_exported').run()
    return new Response(
      'Score,Words\n' + report.score + ',' + report.word_count + '\n',
      {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': 'attachment; filename=report.csv',
          'Cache-Control': 'no-store',
        },
      },
    )
  })
}
