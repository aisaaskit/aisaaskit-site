import { Hono } from 'hono'
import type { ServiceBindingFetcher } from '@aisaaskit/kit/analytics'
import { renderMcpRegistryAuth } from '@aisaaskit/agent/mcp-server'
import { createTrackingRoutes, handleCollectEvents } from '@aisaaskit/kit/tracking'
import {
  hasQaOrInternalPathParam,
  isBotOrHeadlessUserAgent,
  tracking,
} from '../shared/tracking.js'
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
  MCP_REGISTRY_PUBLIC_KEY?: string
  DASHBOARD?: ServiceBindingFetcher
  ASSETS?: { fetch(request: Request): Promise<Response> }
}

const GOOGLE_SITE_VERIFICATION_PATH = '/googledc34aa1bb7638284.html'
const GOOGLE_SITE_VERIFICATION_BODY =
  'google-site-verification: googledc34aa1bb7638284.html'

// SHA-256 hash matches deterministic <style id="ssr-critical"> injected by scripts/prerender.mjs
const SITE_CSP = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'sha256-T5etJ0LbrPMZ7vRqv5EV9zs5poGPmZhBve9SuZn1PAc='",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ')

function normalizeAssetContentType(rawCt: string | null, reqPath: string): string | null {
  const ct = (rawCt ?? '').trim()
  const mediaType = ct.split(';')[0]?.trim().toLowerCase() ?? ''
  if (!ct || mediaType === 'application/octet-stream') {
    if (reqPath.endsWith('.xml')) return 'application/xml; charset=utf-8'
    if (reqPath.endsWith('.md')) return 'text/markdown; charset=utf-8'
    if (reqPath.endsWith('.txt')) return 'text/plain; charset=utf-8'
    if (reqPath.endsWith('.json')) return 'application/json; charset=utf-8'
    return ct || null
  }
  if (/;\s*charset\s*=/i.test(ct)) return ct
  if (
    mediaType.startsWith('text/') ||
    mediaType === 'application/xml' ||
    mediaType === 'application/json' ||
    mediaType === 'application/javascript' ||
    mediaType === 'image/svg+xml'
  ) {
    return `${mediaType}; charset=utf-8`
  }
  return ct
}

function isBotOrHeadlessRequest(request: Request): boolean {
  if (isBotOrHeadlessUserAgent(request.headers.get('user-agent'))) return true
  const secChUa = request.headers.get('sec-ch-ua') ?? ''
  if (/headlesschrome/i.test(secChUa)) return true
  const purpose = (
    request.headers.get('purpose') ??
    request.headers.get('sec-purpose') ??
    request.headers.get('x-purpose') ??
    ''
  ).toLowerCase()
  return purpose.includes('prefetch') || purpose.includes('preview')
}

function payloadHasQaOrInternalPath(rawText: string): boolean {
  try {
    const parsed = JSON.parse(rawText) as {
      path?: unknown
      events?: Array<{ path?: unknown }>
    }
    if (typeof parsed?.path === 'string' && hasQaOrInternalPathParam(parsed.path)) {
      return true
    }
    if (Array.isArray(parsed?.events)) {
      return parsed.events.some(
        (ev) => typeof ev?.path === 'string' && hasQaOrInternalPathParam(ev.path),
      )
    }
  } catch {
    // Let handleCollectEvents return the standard 400 Invalid JSON error.
  }
  return false
}

const TRACKING_CONFIG = {
  projectId: 'aisaaskit',
  events: tracking.events,
} as const

function applySiteSecurityHeaders(headers: Headers, production: boolean): void {
  if (production) {
    headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains; preload',
    )
  } else {
    headers.set('X-Robots-Tag', 'noindex, nofollow')
  }
  headers.set('Content-Security-Policy', SITE_CSP)
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
}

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
    const selfOrigin = new URL(c.req.url).origin
    const fetcher: typeof fetch = (input, init) => {
      const targetStr =
        typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
      const targetUrl = new URL(targetStr)
      // Cloudflare Custom Domains return HTTP 522 when a Worker self-fetches its own origin.
      // Route same-origin non-/api/ GETs directly through the in-process Worker handler instead.
      if (targetUrl.origin === selfOrigin && !targetUrl.pathname.startsWith('/api/')) {
        return Promise.resolve(
          app.fetch(
            new Request(targetUrl.toString(), {
              method: 'GET',
              headers: init?.headers,
            }),
            c.env,
          ),
        )
      }
      return globalThis.fetch(input, init)
    }
    const report = await runLiveGeoAudit(body.url, { fetcher })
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

// First-party managed event collector (POST /e & POST /api/events) with automatic QA,
// internal, and bot/headless UA isolation so automated traffic never pollutes human funnels.
for (const trackingPath of ['/e', '/api/events'] as const) {
  app.use(trackingPath, async (c, next) => {
    if (c.req.method !== 'POST') {
      await next()
      return
    }
    const isBot = isBotOrHeadlessRequest(c.req.raw)
    let rawText: string | null = null
    let pathIsQa = false
    if (!isBot && c.req.header('x-aisaas-qa') !== '1') {
      try {
        rawText = await c.req.raw.clone().text()
        pathIsQa = payloadHasQaOrInternalPath(rawText)
      } catch {
        rawText = null
      }
    }
    if (!isBot && !pathIsQa) {
      await next()
      return
    }
    const headers = new Headers(c.req.raw.headers)
    headers.set('x-aisaas-qa', '1')
    const bodyText = rawText ?? (await c.req.raw.text())
    const taggedRequest = new Request(c.req.url, {
      method: 'POST',
      headers,
      body: bodyText,
    })
    let execCtx: Parameters<typeof handleCollectEvents>[3]
    try {
      execCtx = c.executionCtx
    } catch {
      execCtx = undefined
    }
    const res = await handleCollectEvents(taggedRequest, c.env, TRACKING_CONFIG, execCtx)
    if (isBot && res.ok) {
      try {
        const data = (await res.clone().json()) as Record<string, unknown>
        if (typeof data === 'object' && data !== null && 'traffic' in data) {
          data.traffic = 'bot'
          data.is_internal = true
          return new Response(JSON.stringify(data), {
            status: res.status,
            headers: { 'content-type': 'application/json; charset=utf-8' },
          })
        }
      } catch {
        // Fall through to original response
      }
    }
    return res
  })
}

createTrackingRoutes(app, TRACKING_CONFIG)

// Hosted Read-Only MCP Streamable HTTP endpoint (JSON-RPC 2.0) + Discovery Server Card
app.all('/mcp', (c) => handleMcpRequest(c))
app.all('/mcp/', (c) => handleMcpRequest(c))
app.get('/.well-known/mcp/server-card.json', (c) =>
  c.json(getMcpServerCard(), 200, {
    'Cache-Control': 'public, max-age=300',
    'Access-Control-Allow-Origin': '*',
  }),
)
app.get('/.well-known/mcp-registry-auth', (c) => {
  const pubKey = c.env?.MCP_REGISTRY_PUBLIC_KEY?.trim()
  if (!pubKey) {
    return c.text('MCP_REGISTRY_PUBLIC_KEY not configured', 404)
  }
  return c.text(renderMcpRegistryAuth(pubKey), 200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=300',
    'Access-Control-Allow-Origin': '*',
  })
})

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
  // Serve Google Search Console verification file directly (HTTP 200) so Cloudflare Assets
  // html_handling never issues a 307 clean-URL redirect to /googledc34aa1bb7638284.
  if (c.req.path === GOOGLE_SITE_VERIFICATION_PATH) {
    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',
    })
    applySiteSecurityHeaders(headers, production)
    return new Response(GOOGLE_SITE_VERIFICATION_BODY, { status: 200, headers })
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

  const normalizedCt = normalizeAssetContentType(
    response.headers.get('Content-Type'),
    c.req.path,
  )
  if (normalizedCt) {
    response.headers.set('Content-Type', normalizedCt)
  }

  const mediaType = (normalizedCt ?? '').split(';')[0]?.trim().toLowerCase() ?? ''
  // Keep edge-injected scripts out of documents protected by the same-origin CSP,
  // while caching static bundles, fonts and icons cleanly across offline navigations.
  if (mediaType === 'text/html') {
    response.headers.set(
      'Cache-Control',
      'public, max-age=0, must-revalidate, no-transform',
    )
  } else if (c.req.path.startsWith('/assets/')) {
    response.headers.set('Cache-Control', 'public, max-age=31536000, immutable')
  } else if (
    mediaType.startsWith('image/') ||
    mediaType.startsWith('font/') ||
    /\.(?:png|ico|webp|woff2|svg)$/i.test(c.req.path)
  ) {
    response.headers.set('Cache-Control', 'public, max-age=86400')
  }

  applySiteSecurityHeaders(response.headers, production)
  return response
})

export default app
