import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const distDir = resolve(root, 'dist')
const template = readFileSync(resolve(distDir, 'index.html'), 'utf8')
const ssrEntryUrl = pathToFileURL(resolve(root, '.ssr-dist/entry-server.js')).href
const { PRERENDER_ROUTES, renderRoute } = await import(ssrEntryUrl)

const HEAD_BLOCK_RE = /<!--ssr-head-start-->[\s\S]*?<!--ssr-head-end-->/

for (const route of PRERENDER_ROUTES) {
  const { html, head } = renderRoute(route)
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
