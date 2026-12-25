import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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

const HEAD_BLOCK_RE = /<!--ssr-head-start-->[\s\S]*?<!--ssr-head-end-->/

for (const route of PRERENDER_ROUTES) {
  const { html, head } = renderRoute(route)
  if (!html.includes('<h1')) {
    throw new Error(`[prerender] Route ${route} rendered without an <h1> element`)
  }
  const doc = template
    .replace(HEAD_BLOCK_RE, head)
    .replace('<!--ssr-outlet-->', html)

  const outFile =
    route === '/'
      ? resolve(distDir, 'index.html')
      : resolve(distDir, `${route.replace(/^\/+/, '')}.html`)
  mkdirSync(dirname(outFile), { recursive: true })
  writeFileSync(outFile, doc, 'utf8')
}

console.log(`[prerender] Generated ${PRERENDER_ROUTES.length} static HTML routes in dist/`)
