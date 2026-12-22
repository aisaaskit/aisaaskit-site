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
  if (!production && c.req.path === '/robots.txt')
    return c.text('User-agent: *\nDisallow: /\n')
  const asset = await c.env.ASSETS.fetch(c.req.raw)
  const response = new Response(asset.body, asset)
  // Keep edge-injected scripts out of documents protected by the same-origin CSP.
  if (asset.headers.get('Content-Type')?.includes('text/html')) {
    response.headers.set(
      'Cache-Control',
      'public, max-age=0, must-revalidate, no-transform',
    )
  }
  if (!production) response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
  )
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  return response
})
export default app
