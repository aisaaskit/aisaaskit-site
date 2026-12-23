import { Hono } from 'hono'
type Bindings = {
  ENVIRONMENT: string
  ASSETS: { fetch(request: Request): Promise<Response> }
}
const app = new Hono<{ Bindings: Bindings }>()
app.get('/api/health', (c) =>
  c.json({ ok: true, project_id: 'aisaaskit', env: c.env.ENVIRONMENT }),
)
app.get('*', async (c) => {
  const production = c.env.ENVIRONMENT === 'production'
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
  if (!production && c.req.path === '/robots.txt')
    return c.text('User-agent: *\nDisallow: /\n')
  let asset = await c.env.ASSETS.fetch(c.req.raw)
  let status = asset.status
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
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  )
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return response
})
export default app
