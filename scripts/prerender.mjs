import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const distDir = resolve(root, 'dist')
const template = readFileSync(resolve(distDir, 'index.html'), 'utf8')
const ssrEntryUrl = pathToFileURL(resolve(root, '.ssr-dist/entry-server.js')).href
const { PRERENDER_ROUTES, renderRoute } = await import(ssrEntryUrl)

const REQUIRED_ROUTES = ['/', '/docs', '/packages', '/playground', '/pricing', '/audit', '/404']
for (const reqRoute of REQUIRED_ROUTES) {
  if (!PRERENDER_ROUTES.includes(reqRoute)) {
    throw new Error(`[prerender] Missing required route in PRERENDER_ROUTES: ${reqRoute}`)
  }
}

// Zero-specificity pre-hydration shell rules guarantee 0px Zero-JS horizontal overflow
// even before external /assets/*.css finishes streaming; SHA-256 is pinned in SITE_CSP.
const CRITICAL_SSR_CSS =
  ':where(*,*::before,*::after){box-sizing:border-box}:where(body,h1,h2,h3,p,pre,ul,dl,figure,dd){margin:0}:where(img,picture,svg){max-width:100%;height:auto}:where(pre){overflow-x:auto;max-width:100%}:where(header){background:#fff;border-bottom:1px solid #dae0e9}:where(.wrap){width:min(1144px,89%);margin-inline:auto}:where(.mast,.mast nav,.brand){display:flex;align-items:center;gap:14px;flex-wrap:wrap}[hidden]{display:none!important}'
const EXPECTED_STYLE_SHA256 = 'T5etJ0LbrPMZ7vRqv5EV9zs5poGPmZhBve9SuZn1PAc='
const actualSha256 = createHash('sha256').update(CRITICAL_SSR_CSS, 'utf8').digest('base64')
if (actualSha256 !== EXPECTED_STYLE_SHA256) {
  throw new Error(
    `[prerender] CRITICAL_SSR_CSS SHA-256 (${actualSha256}) drifted from SITE_CSP (${EXPECTED_STYLE_SHA256})`,
  )
}

const assetsDir = resolve(distDir, 'assets')
const woff2Files = readdirSync(assetsDir)
  .filter((f) => f.endsWith('.woff2'))
  .sort()
const fontPreloadLinks = woff2Files
  .map(
    (f) =>
      `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin />`,
  )
  .join('\n    ')

const HEAD_BLOCK_RE = /<!--ssr-head-start-->[\s\S]*?<!--ssr-head-end-->/

for (const route of PRERENDER_ROUTES) {
  const { html, head } = renderRoute(route)
  if (!html.includes('<h1')) {
    throw new Error(`[prerender] Route ${route} rendered without an <h1> element`)
  }
  const enrichedHead = [
    head,
    fontPreloadLinks,
    `<style id="ssr-critical">${CRITICAL_SSR_CSS}</style>`,
  ]
    .filter(Boolean)
    .join('\n    ')

  const doc = template
    .replace(HEAD_BLOCK_RE, enrichedHead)
    .replace('<!--ssr-outlet-->', html)

  const outFile =
    route === '/'
      ? resolve(distDir, 'index.html')
      : resolve(distDir, `${route.replace(/^\/+/, '')}.html`)
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, doc, 'utf8')
}

console.log(`[prerender] Generated ${PRERENDER_ROUTES.length} static HTML routes in dist/`)
