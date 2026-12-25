import { Hono } from 'hono'
import type { ServiceBindingFetcher } from '@aisaaskit/kit/analytics'
import { createTrackingRoutes } from '@aisaaskit/kit/tracking'
import { tracking } from '../shared/tracking.js'
import { version } from '../web/src/data/landing.js'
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
