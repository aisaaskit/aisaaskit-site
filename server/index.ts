import { Hono } from 'hono'
import type { ServiceBindingFetcher } from '@aisaaskit/kit/analytics'
import { createTrackingRoutes } from '@aisaaskit/kit/tracking'
import { tracking } from '../shared/tracking.js'
import { version } from '../web/src/data/landing.js'
import {
  AuditInputError,
  checkAuditRateLimit,
  renderAuditBadgeSvg,
  runLiveGeoAudit,
} from './audit.js'
import { getMcpServerCard, handleMcpRequest } from './mcp.js'

export interface EnvBindings {
  ENVIRONMENT?: string
  ROBOTS_NOINDEX?: string
  AISAAS_PROJECT_ID?: string
  AISAAS_DASHBOARD_URL?: string
  AISAAS_DASHBOARD_TOKEN?: string
  DASHBOARD_API_TOKEN?: string
  DASHBOARD?: ServiceBindingFetcher
  ASSETS?: { fetch(request: Request): Promise<Response> }
}

export const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ')

const app = new Hono<{ Bindings: EnvBindings }>()

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    project_id: 'aisaaskit',
    env: c.env?.ENVIRONMENT ?? 'local',
    version,
  }),
)

app.get('/api/audit/badge.svg', (c) => {
  const svg = renderAuditBadgeSvg(
    c.req.query('score'),
    c.req.query('grade'),
  )
  return new Response(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'X-Content-Type-Options': 'nosniff',
      'Access-Control-Allow-Origin': '*',
    },
  })
})

app.post('/api/audit', async (c) => {
  const clientIp =
    c.req.header('cf-connecting-ip') ??
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ??
    'anon'
  const rate = checkAuditRateLimit(clientIp)
  if (!rate.allowed) {
    return c.json(
      {
        ok: false,
        error: {
          code: 'RATE_LIMITED',
          message: `Too many live audits from this IP. Retry in ${rate.retryAfterSec}s or run npx aisaaskit qa seo locally.`,
        },
      },
      429,
      { 'Retry-After': String(rate.retryAfterSec) },
    )
  }

  let body: { url?: unknown }
  try {
    body = (await c.req.json()) as { url?: unknown }
  } catch {
    return c.json(
      {
        ok: false,
        error: { code: 'INVALID_JSON', message: 'Expected JSON body { "url": "https://..." }.' },
      },
      400,
    )
  }

  if (typeof body?.url !== 'string') {
    return c.json(
      {
        ok: false,
        error: { code: 'INVALID_URL', message: 'Provide a string "url" property to audit.' },
      },
      400,
    )
  }

  try {
    const report = await runLiveGeoAudit(body.url)
    return c.json(report, 200, { 'Cache-Control': 'no-store' })
  } catch (err) {
    if (err instanceof AuditInputError) {
      return c.json(
        { ok: false, error: { code: err.code, message: err.message } },
        err.status,
      )
    }
    return c.json(
      {
        ok: false,
        error: {
          code: 'AUDIT_FAILED',
          message: 'Unexpected error while auditing target URL.',
        },
      },
      502,
    )
  }
})

// First-party managed event collector (POST /e & POST /api/events) with automatic QA isolation
createTrackingRoutes(app, {
  projectId: 'aisaaskit',
  events: tracking.events,
})

// Hosted Read-Only MCP Streamable HTTP endpoint (JSON-RPC 2.0) + Discovery Server Card
app.all('/mcp', (c) => handleMcpRequest(c))
app.all('/mcp/', (c) => handleMcpRequest(c))
app.get('/.well-known/mcp/server-card.json', (c) =>
  c.json(getMcpServerCard(), 200, {
    'Cache-Control': 'public, max-age=300',
    'Access-Control-Allow-Origin': '*',
  }),
)

app.get('*', async (c) => {
  const production = c.env?.ENVIRONMENT === 'production'
  const reqUrl = new URL(c.req.url)
  if (
    production &&
    reqUrl.protocol === 'http:' &&
    reqUrl.hostname !== 'localhost' &&
    reqUrl.hostname !== '127.0.0.1'
  ) {
    reqUrl.protocol = 'https:'
    return c.redirect(reqUrl.toString(), 301)
  }
  if (!production && c.req.path === '/robots.txt') {
    return c.text('User-agent: *\nDisallow: /\n')
  }
  if (!c.env?.ASSETS) {
    return c.text('Assets binding unavailable', 404)
  }

  let asset = await c.env.ASSETS.fetch(c.req.raw)
  const status = asset.status
  if (
    status === 404 &&
    !c.req.path.startsWith('/api/') &&
    !/\.[a-z0-9]{2,6}$/i.test(c.req.path)
  ) {
    const fallbackUrl = new URL('/404.html', c.req.url)
    const fallback = await c.env.ASSETS.fetch(new Request(fallbackUrl))
    if (fallback.ok) {
      asset = fallback
    }
  }

  const response = new Response(asset.body, {
    status,
    statusText: asset.statusText,
    headers: new Headers(asset.headers),
  })
  // Keep edge-injected scripts out of documents protected by the same-origin CSP.
  if (asset.headers.get('Content-Type')?.includes('text/html')) {
    response.headers.set(
      'Cache-Control',
      'public, max-age=0, must-revalidate, no-transform',
    )
  }
  if (production) {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload',
    )
  } else {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }
  response.headers.set('Content-Security-Policy', SITE_CSP)
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return response
})

export default app
