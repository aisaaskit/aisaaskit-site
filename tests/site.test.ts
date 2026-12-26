import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import app from '../server/index'
import { resetAuditRateLimiter } from '../server/audit'
import {
  build,
  install,
  createCmd,
  init,
  baseline,
  verify,
  deploy,
  qa,
  evaluate,
  copilot,
} from '../shared/builder.js'
import { faq, links, packages, skills, version } from '../web/src/data/landing'
import { examples } from '../web/src/data/examples'
import { renderRoute } from '../web/src/entry-server'
import { AUDIT_FAQ } from '../web/src/pages/AuditPage'
import { PRICING_FAQ } from '../web/src/pages/PricingPage'
import { PACKAGES_FAQ } from '../web/src/pages/PackagesPage'
import { DOCS_CLI_FAQ } from '../web/src/pages/docs/DocsCliPage'
import { DOCS_EVALS_FAQ } from '../web/src/pages/docs/DocsEvalsPage'
import { DOCS_GROWTH_FAQ } from '../web/src/pages/docs/DocsGrowthPage'
import { DOCS_QUICKSTART_FAQ } from '../web/src/pages/docs/DocsIndexPage'
import { DOCS_KIT_FAQ } from '../web/src/pages/docs/DocsKitPage'
import { DOCS_WORKFLOWS_FAQ } from '../web/src/pages/docs/DocsWorkflowsPage'
import { PRERENDER_ROUTES, ROUTE_META, renderRouteHeadHtml } from '../web/src/lib/seo'
import { buildFaqPageJsonLd, extractJsonLdBlocks } from '@aisaaskit/kit/seo'
import { EXIT_CODES } from '@aisaaskit/contracts'

describe('CLI builder', () => {
  it('preserves the quickstart verbatim and avoids shell && chaining', () => {
    expect(install).toBe('npm i -g aisaaskit')
    expect(createCmd).toBe('npm create aisaaskit@latest my-app')
    expect(build().commands.split('\n')[0]).toBe(install)
    expect(build().commands.split('\n')[1]).toBe(init)
    expect(build().commands).not.toContain('deploy push')
    expect(build().code).not.toContain('sandboxAdapter')
    for (const cmd of [
      install,
      createCmd,
      init,
      baseline,
      verify,
      deploy,
      qa,
      evaluate,
      build('report-app', true, 6, 0.12, true, 'memory').commands,
      ...examples.map(([, cmd]) => cmd),
    ]) {
      expect(cmd).not.toContain('&&')
      expect(cmd).not.toContain('npm i -g @aisaaskit/cli')
      expect(cmd).not.toMatch(/(^|\n)aisaas /)
      expect(cmd).not.toMatch(/aisaaskit (app|agent|control|context|ticket|promote) /)
      expect(cmd).not.toContain('--app ')
    }
    expect(examples).toHaveLength(5)
    expect(examples.map(([name]) => name)).toContain('Agent + Sandbox (SDK)')
    expect(examples.map(([name]) => name)).toContain(
      'Edge Runtime + Tracking (SDK)',
    )
  })
  it('matches the mounted capabilities and release settings', () => {
    const { commands, code } = build('report-app', true, 6, 0.12, true)
    expect(commands).toContain('aisaaskit project init report-app')
    expect(commands).toContain('cd report-app')
    expect(commands).toContain('aisaaskit project add agent --with-sandbox')
    expect(commands).toContain('aisaaskit ai eval run --json')
    expect(commands).toContain('aisaaskit project verify --json')
    expect(commands).toContain('aisaaskit deploy push --env sandbox --plan latest')
    expect(commands).not.toContain('production')
    expect(code).toContain('resolveSandbox: () => sandboxAdapter')
    expect(code).toContain('lazySandbox: true')
    expect(code).toContain('maxSteps: 6')
    expect(code).toContain('maxCostUsd: 0.12')

    const e2b = build('report-app', true, 6, 0.12, false, 'r2', 'e2b')
    expect(e2b.commands).toContain('aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json')
    expect(e2b.commands).toContain('aisaaskit ai sandbox verify --dir . --json')
    expect(e2b.code).toContain('destroySandboxAfterBatch: true')
  })
  it.each(['r2', 'd1', 'memory'])(
    'selects the %s workspace and mount route',
    (storage) => {
      const output = build('files', false, 5, 0.25, false, storage)
      expect(output.commands.includes('--minimal')).toBe(storage === 'memory')
      expect(output.workspace.includes('createR2WorkspaceFS')).toBe(
        storage === 'r2',
      )
      expect(output.workspace.includes('createSqlWorkspaceFS')).toBe(
        storage !== 'memory',
      )
      expect(output.commands).toContain('--routes /copilot')
      expect(copilot).toContain('<AgentChat />')
      expect(copilot).toContain("from '../components/AgentChat'")
      expect(copilot).not.toContain('AgentChat.astro')
    },
  )
  it('rejects unknown storage', () =>
    expect(() => build('test', false, 1, 1, false, 'other')).toThrow())
  it.each([
    'test;id',
    '$(date)',
    '-p',
    '../root',
    'x\ny',
    'a--b',
    'app name',
    '<svg>',
    'a'.repeat(41),
  ])('rejects unsafe project %s', (name) => expect(() => build(name)).toThrow())
  it.each([
    [0, 1],
    [2.5, 1],
    [51, 1],
    [10, Infinity],
    [4, NaN],
    [10, 0],
  ])('rejects invalid limits %s/%s', (steps, budget) =>
    expect(() => build('app', false, steps, budget)).toThrow(),
  )
})
describe('published contracts', () => {
  it('uses the public package set and exit codes', () => {
    expect(version).toBe('0.4.0')
    for (const name of ['core', 'kit']) {
      const installed = JSON.parse(
        readFileSync(
          'node_modules/@aisaaskit/' + name + '/package.json',
          'utf8',
        ),
      )
      expect(installed.version).toMatch(/^0\.4\.\d+$/)
    }
    const names = packages.map((p) => p.metric)
    expect(names).toHaveLength(10)
    expect(names).toContain('aisaaskit')
    expect(names).toContain('create-aisaaskit')
    expect(names).toContain('@aisaaskit/cli')
    expect(names).toContain('@aisaaskit/contracts')
    expect(names).toContain('@aisaaskit/agent')
    expect(names).toContain('@aisaaskit/plugin-patrol')
    expect(
      packages.find((p) => p.metric === '@aisaaskit/extractors')?.version,
    ).toBe('0.4.0')
    expect(skills).toHaveLength(14)
    expect(skills.map(([name]) => name)).toEqual([
      'aisaaskit-project-lifecycle',
      'aisaaskit-platform-evolve',
      'aisaaskit-site-discovery',
      'aisaaskit-dev',
      'aisaaskit-app-walkthrough',
      'aisaaskit-loop-growth',
      'aisaaskit-intake-triage',
      'aisaaskit-loop-qa',
      'aisaaskit-loop-sdk',
      'aisaaskit-ui-craft',
      'aisaaskit-seo-geo',
      'aisaaskit-research',
      'aisaaskit-game-release',
      'aisaaskit-ml-loop',
    ])
    expect(skills.every(([name]) => name.startsWith('aisaaskit-'))).toBe(true)
    expect(Object.values(EXIT_CODES)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })
  it('lists every canonical page once including /docs/workflows, /docs/growth, /pricing and /audit', () => {
    const xml = readFileSync('public/sitemap.xml', 'utf8')
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(locs).toHaveLength(12)
    expect(locs).toContain('https://aisaaskit.app/docs/workflows')
    expect(locs).toContain('https://aisaaskit.app/docs/growth')
    expect(locs).toContain('https://aisaaskit.app/pricing')
    expect(locs).toContain('https://aisaaskit.app/audit')
    expect(locs).toEqual(
      ['/', ...links.map((l) => l.href)].map(
        (p) => 'https://aisaaskit.app' + p,
      ),
    )
    const skillDoc = readFileSync('public/SKILL.md', 'utf8')
    expect(skillDoc).toContain('npm i -g aisaaskit')
    expect(skillDoc).toContain('npm create aisaaskit@latest my-app')
    expect(skillDoc).toContain('https://console.aisaaskit.app')
    expect(skillDoc).toContain('https://aisaaskit.app/docs/growth')
    expect(skillDoc).toContain('aisaaskit project init')
    expect(skillDoc).toContain('aisaaskit ai eval run --json')
    expect(skillDoc).toContain('--project my-app')
    expect(skillDoc).toContain('v0.4.0')
    expect(skillDoc).not.toContain('v0.3.44')
    expect(skillDoc).not.toContain('v0.3.33')
    expect(skillDoc).not.toContain('aisaaskit login --env sandbox')
    expect(skillDoc).toContain('aisaaskit login')
    expect(skillDoc).not.toContain('growth cred')
    expect(skillDoc).not.toContain('growth collector')
    expect(skillDoc).not.toMatch(/aisaaskit (db|env) /)
    expect(skillDoc).toContain('aisaaskit-dev')
    expect(skillDoc).toContain('aisaaskit-project-lifecycle')
    expect(skillDoc).toContain('aisaaskit-platform-evolve')
    expect(skillDoc).toContain('aisaaskit-seo-geo')
    expect(skillDoc).toContain('aisaaskit-research')
    expect(skillDoc).toContain('aisaaskit-loop-qa')
    expect(skillDoc).toContain('aisaaskit-loop-sdk')
    expect(skillDoc).toContain('aisaaskit-loop-growth')
    expect(skillDoc).toContain('aisaaskit next --json')
    expect(skillDoc).toContain('aisaaskit meta next --json')
    for (const retired of [
      'seo-geo-component-guard',
      'wf-saas-qa-repair',
      'wf-sdk-cli-qa-repair',
      'wf-saas-growth-conversion',
      'wf-meta-skill-workflow-evolve',
      'topic-research',
      'competitor-research',
      'loop-evolve',
    ]) {
      expect(skillDoc, `SKILL.md no retired ${retired}`).not.toContain(retired)
    }
    expect(skillDoc).toContain('@aisaaskit/kit/credits')
    expect(skillDoc).toContain('@aisaaskit/kit/commerce')
    expect(skillDoc).toContain('@aisaaskit/kit/email')
    expect(skillDoc).toContain('aisaaskit wiki query')
    expect(skillDoc).toContain('aisaaskit console cred')
    expect(skillDoc).toContain('aisaaskit console collector')
    expect(skillDoc).toContain('aisaaskit project env check')
    expect(skillDoc).toContain('aisaaskit project db status')
    expect(skillDoc).toContain('aisaaskit ai capabilities show')
    expect(skillDoc).toContain('aisaaskit ai sandbox costs')
    expect(skillDoc).toContain('aisaaskit schema project.env.diff --compact --json')
    expect(skillDoc).toContain('aisaaskit ai sandbox verify')
    expect(skillDoc).toContain('aisaaskit qa mcp')
    expect(skillDoc).toContain('aisaaskit growth distribution sync-prs')
    expect(skillDoc).not.toContain('aisaaskit patrol ')
    expect(skillDoc).not.toContain('npm i -g @aisaaskit/cli')
    expect(skillDoc).not.toMatch(/aisaaskit (app|agent|control|context|ticket|promote) /)
    expect(skillDoc).not.toContain('--app ')
    expect(skillDoc).not.toContain('AgentChat.astro')
    expect(skillDoc).not.toContain('--only aisaas-dev')
    expect(skillDoc).not.toMatch(/```sh[\s\S]*?&&[\s\S]*?```/)
    const llmsDoc = readFileSync('public/llms.txt', 'utf8')
    expect(llmsDoc).toContain('v0.4.0')
    expect(llmsDoc).not.toContain('v0.3.44')
    expect(llmsDoc).not.toContain('v0.3.33')
    expect(llmsDoc).not.toContain('github.com/aisaaskit/aisaas')
    expect(llmsDoc).toContain('https://github.com/aisaaskit/kit')
    expect(llmsDoc).not.toContain('growth cred')
    expect(llmsDoc).not.toContain('growth collector')
    expect(llmsDoc).not.toMatch(/aisaaskit (db|env) /)
    expect(llmsDoc).toContain('5 core S0–S5')
    expect(llmsDoc).toContain('project db')
    expect(llmsDoc).toContain('project env')
    expect(llmsDoc).toContain('console cred')
    expect(llmsDoc).toContain('console collector')
    expect(llmsDoc).toContain('@aisaaskit/extractors')
    expect(llmsDoc).toContain('@aisaaskit/contracts')
    expect(llmsDoc).toContain('@aisaaskit/kit/credits')
    expect(llmsDoc).toContain('@aisaaskit/kit/commerce')
    expect(llmsDoc).toContain('@aisaaskit/kit/email')
    expect(llmsDoc).toContain('aisaaskit wiki')
    expect(llmsDoc).toContain('growth keyword-expand')
    expect(llmsDoc).toContain('growth seo-matrix')
    expect(llmsDoc).toContain('growth geo-evolve')
    expect(llmsDoc).toContain('ai sandbox verify')
    expect(llmsDoc).toContain('ai capabilities show/set')
    expect(llmsDoc).toContain('ai sandbox costs')
    expect(llmsDoc).toContain('https://aisaaskit.app/mcp')
    expect(llmsDoc).toContain('qa mcp')
    expect(llmsDoc).toContain('React 19')
    expect(llmsDoc).not.toContain('Astro UI blocks')
    expect(llmsDoc).not.toContain('AgentChat.astro')
    expect(llmsDoc).not.toContain('<<<<<<<')
    for (const retired of [
      'seo-geo-component-guard',
      'wf-saas-qa-repair',
      'wf-sdk-cli-qa-repair',
      'wf-saas-growth-conversion',
      'wf-meta-skill-workflow-evolve',
      'topic-research',
      'competitor-research',
      'loop-evolve',
    ]) {
      expect(llmsDoc, `llms.txt no retired ${retired}`).not.toContain(retired)
    }
    expect(llmsDoc).toContain('aisaaskit-project-lifecycle')
    expect(llmsDoc).toContain('aisaaskit-platform-evolve')
    expect(llmsDoc).toContain('aisaaskit-seo-geo')
    expect(llmsDoc).toContain('aisaaskit-research')
    expect(llmsDoc).toContain('aisaaskit-loop-growth')
    expect(llmsDoc).toContain('aisaaskit next')
    expect(llmsDoc).toContain('aisaaskit meta next')
    const readmeDoc = readFileSync('README.md', 'utf8')
    const agentsDoc = readFileSync('AGENTS.md', 'utf8')
    const lockDoc = readFileSync('aisaas.lock', 'utf8')
    expect(readmeDoc).not.toMatch(/astro/i)
    expect(readmeDoc).not.toContain('convee')
    expect(readmeDoc).toContain('https://github.com/aisaaskit/kit')
    expect(agentsDoc).not.toMatch(/astro/i)
    expect(agentsDoc).not.toContain('convee')
    expect(lockDoc).toContain('cli_version: 0.4.0')
    expect(lockDoc).toContain('sdk_version: 0.4.0')
  })
  it('keeps FAQ markup in sync', () => {
    expect(faq.length).toBeGreaterThanOrEqual(8)
    expect(buildFaqPageJsonLd(faq).mainEntity).toEqual(
      faq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    )
  })
  it('enforces GEO metadata, JSON-LD, AI crawler policy and ownership verification files', () => {
    for (const route of PRERENDER_ROUTES) {
      const meta = ROUTE_META[route]
      expect(meta.title.length, `${route} title length`).toBeLessThanOrEqual(60)
      expect(meta.description.length, `${route} desc min`).toBeGreaterThanOrEqual(110)
      expect(meta.description.length, `${route} desc max`).toBeLessThanOrEqual(155)
      const head = renderRouteHeadHtml(route)
      expect(head).toContain('application/ld+json')
      expect(head).toContain('"@type":"Organization"')
      const jsonLdBlocks = extractJsonLdBlocks(head)
      const orgBlock = jsonLdBlocks.find((b) => b['@type'] === 'Organization') as
        | { sameAs?: string[] }
        | undefined
      expect(orgBlock?.sameAs).toEqual(
        expect.arrayContaining([
          'https://github.com/aisaaskit/cloudflare-saas-starter-lite',
          'https://www.npmjs.com/package/aisaaskit',
          'https://www.npmjs.com/package/@aisaaskit/kit',
          'https://www.npmjs.com/package/@aisaaskit/core',
        ]),
      )
      if (route !== '/404') {
        expect(head).toContain(
          '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
        )
        expect(head).toContain('<meta property="og:image:width" content="1200" />')
        expect(head).toContain('<meta property="og:image:height" content="630" />')
        expect(head).toContain(
          '<meta name="twitter:image" content="https://aisaaskit.app/og.png" />',
        )
        expect(head).toContain('"@type":"BreadcrumbList"')
        const webPage = jsonLdBlocks.find((b) => b['@type'] === 'WebPage') as
          | {
              url?: string
              primaryImageOfPage?: {
                '@type'?: string
                url?: string
                contentUrl?: string
                width?: number
                height?: number
              }
            }
          | undefined
        expect(webPage, `${route} WebPage JSON-LD`).toBeDefined()
        expect(webPage?.primaryImageOfPage).toMatchObject({
          '@type': 'ImageObject',
          url: 'https://aisaaskit.app/og.png',
          contentUrl: 'https://aisaaskit.app/og.png',
          width: 1200,
          height: 630,
        })
      } else {
        expect(head).toContain('<meta name="robots" content="noindex, nofollow" />')
        expect(jsonLdBlocks.find((b) => b['@type'] === 'WebPage')).toBeUndefined()
      }
      if (route === '/') {
        expect(head).toContain('"@type":"SoftwareApplication"')
        expect(head).toContain('"featureList"')
      }
    }
    const indexHtml = readFileSync('index.html', 'utf8')
    expect(indexHtml).toContain('<meta property="og:image:width" content="1200" />')
    expect(indexHtml).toContain('<meta property="og:image:height" content="630" />')
    expect(indexHtml).toContain(
      '<meta name="twitter:image" content="https://aisaaskit.app/og.png" />',
    )
    const robots = readFileSync('public/robots.txt', 'utf8')
    for (const bot of [
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'Claude-SearchBot',
      'PerplexityBot',
      'Google-Extended',
      'Applebot-Extended',
      'Bingbot',
      'Amazonbot',
    ]) {
      expect(robots).toContain(`User-agent: ${bot}\nAllow: /`)
    }
    expect(robots).toContain('Sitemap: https://aisaaskit.app/sitemap.xml')
    const llms = readFileSync('public/llms.txt', 'utf8')
    expect(Buffer.byteLength(llms, 'utf8')).toBeLessThan(15 * 1024)
    expect(llms).toContain('https://github.com/aisaaskit/cloudflare-saas-starter-lite')
    expect(llms).toContain('https://www.npmjs.com/package/aisaaskit')
    expect(llms).toContain('https://www.npmjs.com/package/@aisaaskit/kit')
    expect(llms).toContain('https://www.npmjs.com/package/@aisaaskit/core')
    const sitemap = readFileSync('public/sitemap.xml', 'utf8')
    const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    for (const url of sitemapUrls) {
      expect(llms, `llms.txt contains ${url}`).toContain(url)
    }
    expect(sitemap).toContain('<lastmod>2026-12-25</lastmod>')
    expect(sitemap).toContain(
      'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
    )
    const imageLocs = [...sitemap.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(
      (m) => m[1],
    )
    const imageTitles = [
      ...sitemap.matchAll(/<image:title>(.*?)<\/image:title>/g),
    ].map((m) => m[1])
    expect(imageLocs).toHaveLength(12)
    expect(imageLocs.every((u) => u === 'https://aisaaskit.app/og.png')).toBe(true)
    expect(imageTitles).toHaveLength(12)
    expect(imageTitles.every((t) => t.trim().length > 0)).toBe(true)
    expect(sitemap).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/)
    expect(readFileSync('public/BingSiteAuth.xml', 'utf8')).toContain('<users>')
    expect(readFileSync('public/googledc34aa1bb7638284.html', 'utf8')).toContain(
      'google-site-verification',
    )
    expect(
      readFileSync('public/bcf446d0659e31f84f580ce3768b8330.txt', 'utf8'),
    ).toBe('bcf446d0659e31f84f580ce3768b8330')
  })
  it.each(['local', 'sandbox', 'production'])(
    'isolates indexing and enforces CSP in %s',
    async (ENVIRONMENT) => {
      const env = {
        ENVIRONMENT,
        ASSETS: {
          fetch: async () =>
            new Response('public', {
              headers: { 'Content-Type': 'text/html' },
            }),
        },
      }
      const page = await app.request('https://aisaaskit.app/', {}, env)
      expect(page.headers.get('X-Robots-Tag')).toBe(
        ENVIRONMENT === 'production' ? null : 'noindex, nofollow',
      )
      expect(page.headers.get('Strict-Transport-Security')).toBe(
        ENVIRONMENT === 'production'
          ? 'max-age=31536000; includeSubDomains; preload'
          : null,
      )
      expect(page.headers.get('Cache-Control')).toContain('no-transform')
      const csp = page.headers.get('Content-Security-Policy') ?? ''
      expect(csp).toContain(
        "script-src 'self' https://static.cloudflareinsights.com;",
      )
      expect(csp).toContain(
        "style-src 'self' 'sha256-T5etJ0LbrPMZ7vRqv5EV9zs5poGPmZhBve9SuZn1PAc=';",
      )
      expect(csp).toContain(
        "connect-src 'self' https://cloudflareinsights.com;",
      )

      const googleVerify = await app.request(
        'https://aisaaskit.app/googledc34aa1bb7638284.html',
        {},
        env,
      )
      expect(googleVerify.status).toBe(200)
      expect(googleVerify.headers.get('Content-Type')).toBe(
        'text/html; charset=utf-8',
      )
      expect(await googleVerify.text()).toBe(
        'google-site-verification: googledc34aa1bb7638284.html',
      )

      const xmlEnv = {
        ENVIRONMENT,
        ASSETS: {
          fetch: async () =>
            new Response('<urlset><url><loc>https://aisaaskit.app/</loc></url></urlset>', {
              headers: { 'Content-Type': 'application/xml' },
            }),
        },
      }
      const sitemapRes = await app.request(
        'https://aisaaskit.app/sitemap.xml',
        {},
        xmlEnv,
      )
      expect(sitemapRes.status).toBe(200)
      expect(sitemapRes.headers.get('Content-Type')).toBe(
        'application/xml; charset=utf-8',
      )

      const iconEnv = {
        ENVIRONMENT,
        ASSETS: {
          fetch: async () =>
            new Response('png', {
              headers: { 'Content-Type': 'image/png' },
            }),
        },
      }
      const iconRes = await app.request(
        'https://aisaaskit.app/favicon.png',
        {},
        iconEnv,
      )
      expect(iconRes.headers.get('Cache-Control')).toBe('public, max-age=86400')
      if (ENVIRONMENT === 'production') {
        const httpRes = await app.request('http://aisaaskit.app/docs', {}, env)
        expect(httpRes.status).toBe(301)
        expect(httpRes.headers.get('Location')).toBe(
          'https://aisaaskit.app/docs',
        )
      }
      const notFoundEnv = {
        ENVIRONMENT,
        ASSETS: {
          fetch: async (req: Request) => {
            if (new URL(req.url).pathname === '/404.html') {
              return new Response('<h1>Route unplugged</h1>', {
                status: 200,
                headers: { 'Content-Type': 'text/html' },
              })
            }
            return new Response('', { status: 404 })
          },
        },
      }
      const nf = await app.request(
        'https://aisaaskit.app/missing-page',
        {},
        notFoundEnv,
      )
      expect(nf.status).toBe(404)
      expect(await nf.text()).toContain('Route unplugged')
      const robots = await app.request('https://aisaaskit.app/robots.txt', {}, env)
      expect(await robots.text()).toBe(
        ENVIRONMENT === 'production'
          ? 'public'
          : 'User-agent: *\nDisallow: /\n',
      )
      expect(
        await (await app.request('/api/health', {}, env)).json(),
      ).toMatchObject({ ok: true, env: ENVIRONMENT, version: '0.4.0' })
    },
  )

  it('handles managed POST /e tracking and Hosted MCP /mcp JSON-RPC 2.0 + server card', async () => {
    const env = { ENVIRONMENT: 'sandbox' }

    const trackRes = await app.request(
      'https://sandbox.aisaaskit.app/e',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-aisaas-qa': '1',
        },
        body: JSON.stringify({
          event_name: 'page_engaged',
          props: { path: '/playground' },
        }),
      },
      env,
    )
    expect(trackRes.status).toBe(200)
    const trackBody = (await trackRes.json()) as {
      ok: boolean
      is_internal: boolean
      traffic: string
      accepted: string[]
    }
    expect(trackBody.ok).toBe(true)
    expect(trackBody.is_internal).toBe(true)
    expect(trackBody.traffic).toBe('internal')
    expect(trackBody.accepted).toHaveLength(1)

    // Verify 1P tracking hygiene across /e and /api/events: QA params, internal=1,
    // path-embedded QA params, and bot/headless UAs must never pollute traffic: "human".
    const prodEnv = { ENVIRONMENT: 'production' }
    const utmQaRes = await app.request(
      'https://aisaaskit.app/api/events?utm_source=qa',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0.0.0 Safari/537.36',
        },
        body: JSON.stringify({
          event_name: 'page_engaged',
          visitor_id: 'v_qa_check_1',
          path: '/docs',
        }),
      },
      prodEnv,
    )
    expect(utmQaRes.status).toBe(200)
    expect(await utmQaRes.json()).toMatchObject({
      ok: true,
      is_internal: true,
      traffic: 'internal',
    })

    const internalParamRes = await app.request(
      'https://aisaaskit.app/api/events?internal=1',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0.0.0 Safari/537.36',
        },
        body: JSON.stringify({
          event_name: 'page_engaged',
          visitor_id: 'v_internal_check_1',
          path: '/docs',
        }),
      },
      prodEnv,
    )
    expect(internalParamRes.status).toBe(200)
    expect(await internalParamRes.json()).toMatchObject({
      ok: true,
      is_internal: true,
      traffic: 'internal',
    })

    const pathQaRes = await app.request(
      'https://aisaaskit.app/e',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/131.0.0.0 Safari/537.36',
        },
        body: JSON.stringify({
          event_name: 'page_engaged',
          visitor_id: 'v_path_qa_1',
          path: '/pricing?utm_source=qa',
        }),
      },
      prodEnv,
    )
    expect(pathQaRes.status).toBe(200)
    expect(await pathQaRes.json()).toMatchObject({
      ok: true,
      is_internal: true,
      traffic: 'internal',
    })

    for (const botUa of [
      'Mozilla/5.0 (compatible; Bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2)',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36',
      'curl/8.7.1',
    ]) {
      const botRes = await app.request(
        'https://aisaaskit.app/api/events',
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'user-agent': botUa,
          },
          body: JSON.stringify({
            event_name: 'page_engaged',
            visitor_id: 'v_bot_probe',
            path: '/',
          }),
        },
        prodEnv,
      )
      expect(botRes.status).toBe(200)
      expect(await botRes.json(), `bot UA ${botUa}`).toMatchObject({
        ok: true,
        is_internal: true,
        traffic: 'bot',
      })
    }

    const humanRes = await app.request(
      'https://aisaaskit.app/e',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'user-agent':
            'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        },
        body: JSON.stringify({
          event_name: 'page_engaged',
          visitor_id: 'v_realhuman_123',
          path: '/docs/kit',
        }),
      },
      prodEnv,
    )
    expect(humanRes.status).toBe(200)
    expect(await humanRes.json()).toMatchObject({
      ok: true,
      is_internal: false,
      traffic: 'human',
    })

    // Verify BingSiteAuth.xml and IndexNow key file pass through verbatim with ; charset=utf-8
    const bingXmlBody = readFileSync('public/BingSiteAuth.xml', 'utf8')
    const indexNowKeyBody = readFileSync('public/bcf446d0659e31f84f580ce3768b8330.txt', 'utf8')
    const verifyAssetEnv = {
      ENVIRONMENT: 'production',
      ASSETS: {
        fetch: async (req: Request) => {
          const p = new URL(req.url).pathname
          if (p === '/BingSiteAuth.xml') {
            return new Response(bingXmlBody, {
              headers: { 'Content-Type': 'application/xml' },
            })
          }
          if (p === '/bcf446d0659e31f84f580ce3768b8330.txt') {
            return new Response(indexNowKeyBody, {
              headers: { 'Content-Type': 'text/plain' },
            })
          }
          return new Response('not found', { status: 404 })
        },
      },
    }
    const bingRes = await app.request('https://aisaaskit.app/BingSiteAuth.xml', {}, verifyAssetEnv)
    expect(bingRes.status).toBe(200)
    expect(bingRes.headers.get('Content-Type')).toBe('application/xml; charset=utf-8')
    expect(await bingRes.text()).toBe(bingXmlBody)

    const keyRes = await app.request(
      'https://aisaaskit.app/bcf446d0659e31f84f580ce3768b8330.txt',
      {},
      verifyAssetEnv,
    )
    expect(keyRes.status).toBe(200)
    expect(keyRes.headers.get('Content-Type')).toBe('text/plain; charset=utf-8')
    expect(await keyRes.text()).toBe(indexNowKeyBody)

    const cardRes = await app.request(
      'https://aisaaskit.app/.well-known/mcp/server-card.json',
      {},
      env,
    )
    expect(cardRes.status).toBe(200)
    const card = (await cardRes.json()) as {
      serverInfo?: { name?: string; version?: string }
      name?: string
      version?: string
      tools?: Array<{ name: string }>
    }
    expect(card.serverInfo?.name ?? card.name).toBe('aisaaskit-docs')
    expect(card.serverInfo?.version ?? card.version).toBe('0.4.0')

    const initRes = await app.request(
      'https://aisaaskit.app/mcp',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method: 'initialize',
          params: {
            protocolVersion: '2025-06-18',
            capabilities: {},
            clientInfo: { name: 'vitest', version: '1.0.0' },
          },
        }),
      },
      env,
    )
    expect(initRes.status).toBe(200)
    const initJson = (await initRes.json()) as {
      result: { serverInfo: { name: string; version: string } }
    }
    expect(initJson.result.serverInfo.name).toBe('aisaaskit-docs')
    expect(initJson.result.serverInfo.version).toBe('0.4.0')

    const pkgCallRes = await app.request(
      'https://aisaaskit.app/mcp',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2025-06-18',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 20,
          method: 'tools/call',
          params: { name: 'list_packages', arguments: {} },
        }),
      },
      env,
    )
    expect(pkgCallRes.status).toBe(200)
    const pkgCallJson = (await pkgCallRes.json()) as {
      result: {
        structuredContent: {
          version: string
          packages: Array<{ metric: string; version: string }>
          skills: Array<{ name: string }>
        }
      }
    }
    expect(pkgCallJson.result.structuredContent.version).toBe('0.4.0')
    expect(pkgCallJson.result.structuredContent.skills).toHaveLength(14)

    const searchCallRes = await app.request(
      'https://aisaaskit.app/mcp',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2025-06-18',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 21,
          method: 'tools/call',
          params: {
            name: 'search_docs',
            arguments: { query: 'credits stripe rfc 8058 wiki geo-evolve' },
          },
        }),
      },
      env,
    )
    expect(searchCallRes.status).toBe(200)
    const searchCallJson = (await searchCallRes.json()) as {
      result: {
        structuredContent: {
          count: number
          results: Array<{ title: string; url: string }>
        }
      }
    }
    expect(searchCallJson.result.structuredContent.count).toBeGreaterThanOrEqual(4)

    const pricingSearchRes = await app.request(
      'https://aisaaskit.app/mcp',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2025-06-18',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 22,
          method: 'tools/call',
          params: {
            name: 'search_docs',
            arguments: { query: 'Pro Indie $29 Studio Fleet $99 Blueprints' },
          },
        }),
      },
      env,
    )
    expect(pricingSearchRes.status).toBe(200)
    const pricingSearchJson = (await pricingSearchRes.json()) as {
      result: {
        structuredContent: {
          count: number
          results: Array<{ title: string; url: string }>
        }
      }
    }
    expect(
      pricingSearchJson.result.structuredContent.results.some((r) =>
        r.url.startsWith('https://aisaaskit.app/pricing'),
      ),
    ).toBe(true)

    const listRes = await app.request(
      'https://aisaaskit.app/mcp',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2025-06-18',
        },
        body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }),
      },
      env,
    )
    expect(listRes.status).toBe(200)
    const listJson = (await listRes.json()) as { result: { tools: Array<{ name: string }> } }
    expect(listJson.result.tools.map((t) => t.name)).toEqual([
      'search_docs',
      'list_packages',
      'generate_agent_setup',
    ])

    const callRes = await app.request(
      'https://aisaaskit.app/mcp',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2025-06-18',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 3,
          method: 'tools/call',
          params: {
            name: 'generate_agent_setup',
            arguments: { project: 'demo-app', sandbox: true, sandboxProvider: 'e2b' },
          },
        }),
      },
      env,
    )
    expect(callRes.status).toBe(200)
    const callJson = (await callRes.json()) as {
      result: { structuredContent: { commands: string; code: string } }
    }
    expect(callJson.result.structuredContent.commands).toContain('--sandbox-provider e2b')
    expect(callJson.result.structuredContent.code).toContain('destroySandboxAfterBatch: true')

    // Trailing slash /mcp/ + invalid tool input returns structured isError: true
    const badRes = await app.request(
      'https://aisaaskit.app/mcp/',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'application/json, text/event-stream',
          'mcp-protocol-version': '2025-06-18',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 4,
          method: 'tools/call',
          params: {
            name: 'generate_agent_setup',
            arguments: { project: '../evil' },
          },
        }),
      },
      env,
    )
    expect(badRes.status).toBe(200)
    const badJson = (await badRes.json()) as { result: { isError?: boolean; content: Array<{ text: string }> } }
    expect(badJson.result.isError).toBe(true)
    expect(badJson.result.content[0]?.text).toContain('lowercase')
  })

  it('prerenders all 16 routes with single h1, GitHub links, legal pages, GTM wedge, commercial docs and /pricing + /audit FAQ JSON-LD parity', () => {
    expect(PRERENDER_ROUTES).toHaveLength(16)
    expect(PRERENDER_ROUTES).toContain('/pricing')
    expect(PRERENDER_ROUTES).toContain('/audit')
    expect(PRERENDER_ROUTES).toContain('/terms')
    expect(PRERENDER_ROUTES).toContain('/privacy')
    expect(PRERENDER_ROUTES).toContain('/refunds')

    for (const legalRoute of ['/terms', '/privacy', '/refunds'] as const) {
      const legalHtml = renderRoute(legalRoute).html
      expect(legalHtml, `${legalRoute} Convee`).toContain('Convee')
      expect(legalHtml, `${legalRoute} Paddle.com`).toContain('Paddle.com')
      expect(legalHtml, `${legalRoute} support email`).toContain('support@aisaaskit.app')
    }
    expect(renderRoute('/terms').html).toContain('not a payment processor')
    expect(renderRoute('/refunds').html).toContain('14-day full refund guarantee')

    for (const route of PRERENDER_ROUTES) {
      const { html, head } = renderRoute(route)
      const h1Matches = html.match(/<h1[\s>]/g) ?? []
      expect(h1Matches, `${route} single h1`).toHaveLength(1)
      expect(html, `${route} GitHub trust link`).toContain(
        'https://github.com/aisaaskit/kit',
      )
      expect(html, `${route} no stale --only aisaas-dev`).not.toContain(
        '--only aisaas-dev',
      )
      expect(html, `${route} no stale v0.3.44`).not.toContain('0.3.44')
      expect(html, `${route} no stale v0.3.33`).not.toContain('v0.3.33')
      expect(html, `${route} no stale growth cred`).not.toContain('growth cred')
      expect(html, `${route} no stale growth collector`).not.toContain('growth collector')
      expect(html, `${route} no stale aisaaskit db/env`).not.toMatch(/aisaaskit (db|env) /)
      for (const legacySkill of [
        'seo-geo-component-guard',
        'wf-saas-qa-repair',
        'wf-sdk-cli-qa-repair',
        'wf-saas-growth-conversion',
        'wf-meta-skill-workflow-evolve',
        'topic-research',
        'competitor-research',
        'loop-evolve',
      ]) {
        expect(html, `${route} no legacy skill ${legacySkill}`).not.toContain(
          legacySkill,
        )
      }
      expect(head.length).toBeGreaterThan(100)
    }

    const homeHtml = renderRoute('/').html
    expect(homeHtml).toContain('Ship &amp; Autonomously Grow')
    expect(homeHtml).toContain('Profitable AI SaaS')
    expect(homeHtml).toContain('$5/mo edge runtime')
    expect(homeHtml).toContain('npx aisaaskit qa seo --url https://your-app.com')
    expect(homeHtml).toContain('geo-capsule answer-capsule')
    expect(homeHtml).toContain('https://github.com/aisaaskit/cloudflare-saas-starter-lite')
    expect(homeHtml).toContain('https://www.npmjs.com/package/aisaaskit')
    expect(homeHtml).toContain('https://www.npmjs.com/package/@aisaaskit/kit')
    expect(homeHtml).toContain('https://www.npmjs.com/package/@aisaaskit/core')
    // Zero literal Markdown backticks leaked into rendered visible HTML text
    const homeVisible = homeHtml.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
    expect(homeVisible, 'no literal markdown backticks on /').not.toMatch(/`[^`<]{2,40}`/)

    // Every canonical URL in public/sitemap.xml must be 1-hop reachable via native <a href> from /
    const sitemapXml = readFileSync('public/sitemap.xml', 'utf8')
    const sitemapPaths = [...sitemapXml.matchAll(/<loc>https:\/\/aisaaskit\.app([^<]*)<\/loc>/g)].map(
      (m) => m[1] || '/',
    )
    expect(sitemapPaths).toHaveLength(12)
    for (const p of sitemapPaths) {
      expect(homeHtml, `1-hop native <a href="${p}"> from /`).toContain(`href="${p}"`)
    }

    // Verify SSR .geo-capsule.answer-capsule + semantic <table> + 1:1 FAQPage parity across core pages
    const faqRouteExpectations = [
      ['/', faq],
      ['/docs', DOCS_QUICKSTART_FAQ],
      ['/docs/workflows', DOCS_WORKFLOWS_FAQ],
      ['/docs/cli', DOCS_CLI_FAQ],
      ['/docs/kit', DOCS_KIT_FAQ],
      ['/docs/evals', DOCS_EVALS_FAQ],
      ['/docs/growth', DOCS_GROWTH_FAQ],
      ['/packages', PACKAGES_FAQ],
      ['/pricing', PRICING_FAQ],
      ['/audit', AUDIT_FAQ],
    ] as const
    for (const [route, expectedFaq] of faqRouteExpectations) {
      const routeHtml = renderRoute(route).html
      expect(routeHtml, `${route} .geo-capsule.answer-capsule`).toContain(
        'geo-capsule answer-capsule',
      )
      expect(routeHtml, `${route} Short answer:`).toContain('Short answer:')
      if (route !== '/audit') {
        expect(routeHtml, `${route} semantic <table>`).toContain('<table>')
      }
      const routeDetailsCount = (routeHtml.match(/<details[\s>]/g) ?? []).length
      expect(routeDetailsCount, `${route} <details> count`).toBe(expectedFaq.length)
      const routeJsonLd = extractJsonLdBlocks(routeHtml)
      const routeFaq = routeJsonLd.find((b) => b['@type'] === 'FAQPage') as
        | { mainEntity?: unknown[] }
        | undefined
      expect(routeFaq, `${route} FAQPage JSON-LD`).toBeDefined()
      expect(routeFaq?.mainEntity).toEqual(buildFaqPageJsonLd(expectedFaq).mainEntity)
    }

    const pricingHtml = renderRoute('/pricing').html
    expect(pricingHtml).toContain('npx aisaaskit qa seo --url https://your-app.com')
    expect(pricingHtml).toContain('data-geo-block="answer-card"')
    expect(pricingHtml).toContain('$0')
    expect(pricingHtml).toContain('Hobby')
    expect(pricingHtml).toContain('20 welcome Patrol Credits (one-time')
    expect(pricingHtml).not.toContain('20 Patrol cr/mo')
    expect(pricingHtml).not.toContain('20 cr/mo')
    expect(pricingHtml).toContain('https://console.aisaaskit.app/access?tab=billing&amp;buy=credit_pack_250')
    expect(pricingHtml).toContain('Pro Indie')
    expect(pricingHtml).toContain('$29')
    expect(pricingHtml).toContain('Rubric v5')
    expect(pricingHtml).toContain('Studio Fleet')
    expect(pricingHtml).toContain('$99')
    expect(pricingHtml).toContain('BYO Runner')
    expect(pricingHtml).not.toContain('autonomous L1 repair PRs')
    expect(pricingHtml).toContain('within 24 hours')
    expect(pricingHtml).toContain('Enterprise / Self-Hosted')
    expect(pricingHtml).toContain('$399')
    expect(pricingHtml).toContain('Patrol &amp; Eval Credit Packs')
    expect(pricingHtml).toContain('$10')
    expect(pricingHtml).toContain('250 credits')
    expect(pricingHtml).toContain('Vertical Production Blueprints')
    expect(pricingHtml).toContain('$149–$299')

    const docsHtml = renderRoute('/docs').html
    expect(docsHtml).toContain('External Setup Checklist')
    expect(docsHtml).toContain('AISAAS_DASHBOARD_TOKEN')
    expect(docsHtml).toContain('/api/billing/webhook')
    expect(docsHtml).not.toContain('aisaaskit login --env sandbox')

    const detailsCount = (pricingHtml.match(/<details[\s>]/g) ?? []).length
    expect(detailsCount).toBe(PRICING_FAQ.length)
    const pricingJsonLd = extractJsonLdBlocks(pricingHtml)
    const faqBlock = pricingJsonLd.find((b) => b['@type'] === 'FAQPage') as
      | { mainEntity?: unknown[] }
      | undefined
    expect(faqBlock).toBeDefined()
    expect(faqBlock?.mainEntity).toEqual(buildFaqPageJsonLd(PRICING_FAQ).mainEntity)

    const kitHtml = renderRoute('/docs/kit').html
    expect(kitHtml).toContain('@aisaaskit/kit/credits')
    expect(kitHtml).toContain('introCredits')
    expect(kitHtml).toContain('@aisaaskit/kit/commerce')
    expect(kitHtml).toContain('?via=')
    expect(kitHtml).toContain('@aisaaskit/kit/email')
    expect(kitHtml).toContain('RFC 8058')

    const cliHtml = renderRoute('/docs/cli').html
    expect(cliHtml).toContain('5 core S0–S5')
    expect(cliHtml).toContain('aisaaskit project db status')
    expect(cliHtml).toContain('aisaaskit project env check')
    expect(cliHtml).toContain('aisaaskit wiki')
    expect(cliHtml).toContain('wiki eval')
    expect(cliHtml).toContain('growth keyword-expand')
    expect(cliHtml).toContain('growth seo-matrix')
    expect(cliHtml).toContain('growth geo-evolve')
    expect(cliHtml).toContain('console cred')
    expect(cliHtml).toContain('console collector')
    expect(cliHtml).toContain('aisaaskit mail')

    const pkgHtml = renderRoute('/packages').html
    const playgroundHtml = renderRoute('/playground').html
    expect(pkgHtml).toContain('--only aisaaskit-dev')
    expect(playgroundHtml).toContain('--only aisaaskit-dev')

    const auditHtml = renderRoute('/audit').html
    expect(auditHtml).toContain('2026 AI Search / GEO &amp; Edge SSR Auditor')
    expect(auditHtml).toContain('npx aisaaskit qa seo --url https://aisaaskit.app/')
    expect(auditHtml).toContain('data-geo-block="answer-card"')
    expect(auditHtml).toContain('/api/audit/badge.svg')
    expect(auditHtml).toContain('Copy GitHub README Badge')
    expect(auditHtml).toContain('Share on X')
    const auditDetailsCount = (auditHtml.match(/<details[\s>]/g) ?? []).length
    expect(auditDetailsCount).toBe(AUDIT_FAQ.length)
    const auditJsonLd = extractJsonLdBlocks(auditHtml)
    const auditFaqBlock = auditJsonLd.find((b) => b['@type'] === 'FAQPage') as
      | { mainEntity?: unknown[] }
      | undefined
    expect(auditFaqBlock).toBeDefined()
    expect(auditFaqBlock?.mainEntity).toEqual(buildFaqPageJsonLd(AUDIT_FAQ).mainEntity)
  })
})

describe('Live GEO & Edge SSR Auditor (/api/audit & /api/audit/badge.svg)', () => {
  it('sanitizes badge.svg parameters against XSS and clamps score/grade strictly', async () => {
    const cleanRes = await app.request(
      'https://aisaaskit.app/api/audit/badge.svg?score=96&grade=A%2B',
    )
    expect(cleanRes.status).toBe(200)
    expect(cleanRes.headers.get('Content-Type')).toContain('image/svg+xml')
    expect(cleanRes.headers.get('Cache-Control')).toBe('public, max-age=3600')
    expect(cleanRes.headers.get('Content-Security-Policy')).toBe(
      "default-src 'none'; style-src 'unsafe-inline'",
    )
    const cleanSvg = await cleanRes.text()
    expect(cleanSvg).toContain('2026 GEO &amp; SSR')
    expect(cleanSvg).toContain('96/100 (A+)')

    const xssRes = await app.request(
      'https://aisaaskit.app/api/audit/badge.svg?score=999"><script>alert(1)</script>&grade=<svg/onload=alert(1)>',
    )
    expect(xssRes.status).toBe(200)
    const xssSvg = await xssRes.text()
    expect(xssSvg).toContain('100/100 (A+)')
    expect(xssSvg).not.toContain('<script')
    expect(xssSvg).not.toContain('onload')
    expect(xssSvg).not.toContain('alert(1)')
  })

  it('blocks SSRF targets across private IPv4, IPv6 mapped/NAT64/6to4/Teredo/ULA, localhost, credentials and malicious 302 redirects', async () => {
    resetAuditRateLimiter()
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)

    try {
      const blockedUrls = [
        'http://127.0.0.1/admin',
        'http://2130706433/',
        'http://localhost/',
        'http://10.0.0.12/',
        'http://172.16.4.2/',
        'http://192.168.1.10/',
        'http://169.254.169.254/latest/meta-data/',
        'http://100.64.0.1/',
        'http://0.0.0.0/',
        'http://[::1]/',
        'http://[fc00::1]/',
        'http://[fd12:3456::1]/',
        'http://[fe80::1]/',
        'http://[::ffff:127.0.0.1]/',
        'http://[64:ff9b::169.254.169.254]/',
        'http://[2002:7f00:1::]/',
        'http://[2001:0000:4136:e378:8000:63bf:3fff:fdd2]/',
        'file:///etc/passwd',
        'ftp://example.com/resource',
        'https://admin:secret@example.com/',
        'https://internal-db.local/',
        'https://metadata.google.internal/',
        'https://example.com:8080/',
      ]

      for (const badUrl of blockedUrls) {
        resetAuditRateLimiter()
        const res = await app.request('https://aisaaskit.app/api/audit', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'cf-connecting-ip': '203.0.113.10',
          },
          body: JSON.stringify({ url: badUrl }),
        })
        expect(res.status, `SSRF block status for ${badUrl}`).toBe(400)
        const json = (await res.json()) as { ok: boolean; error: { code: string } }
        expect(json.ok).toBe(false)
      }
      expect(fetchSpy).not.toHaveBeenCalled()

      // Public domain returning 302 redirect to AWS IMDS 169.254.169.254 must be blocked BEFORE hop 1
      fetchSpy.mockResolvedValueOnce(
        new Response('', {
          status: 302,
          headers: { Location: 'http://169.254.169.254/latest/meta-data/' },
        }),
      )
      const redirectRes = await app.request('https://aisaaskit.app/api/audit', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': '203.0.113.11',
        },
        body: JSON.stringify({ url: 'https://public-redirect.example' }),
      })
      expect(redirectRes.status).toBe(400)
      const redirectJson = (await redirectRes.json()) as {
        ok: boolean
        error: { code: string }
      }
      expect(redirectJson.ok).toBe(false)
      expect(redirectJson.error.code).toBe('SSRF_BLOCKED')
      expect(fetchSpy).toHaveBeenCalledTimes(1)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('scores a clean SSR + GEO site at 100/100 (A+) vs an empty <div id="root"></div> CSR SPA at F, and enforces per-IP rate limits', async () => {
    resetAuditRateLimiter()
    const words65 = Array.from(
      { length: 70 },
      (_, i) => `edgeword${i + 1}`,
    ).join(' ')
    const cleanHtml = `<!doctype html>
<html lang="en">
  <head>
    <title>Clean Edge AI SaaS — Fast Cloudflare Workers Runtime</title>
    <meta name="description" content="Ship a fast, zero-JS-first-paint AI SaaS on Cloudflare Workers with full JSON-LD, AnswerCard capsules and Markdown llms.txt." />
    <link rel="canonical" href="https://clean-saas.example/" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <meta property="og:image" content="https://clean-saas.example/og.png" />
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'Clean Edge AI SaaS',
    })}</script>
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'Does it render on the edge?',
          acceptedAnswer: { '@type': 'Answer', text: 'Yes, via static SSR.' },
        },
      ],
    })}</script>
  </head>
  <body>
    <main>
      <h1>Clean Edge AI SaaS</h1>
      <section data-geo-block="answer-card" class="answer-capsule">
        <p>Short answer: ${words65}</p>
      </section>
      <section data-geo-block="faq-accordion" id="faq">
        <details><summary>Does it render on the edge?</summary><p>Yes, via static SSR.</p></details>
      </section>
    </main>
  </body>
</html>`

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const u = new URL(typeof input === 'string' ? input : input.toString())
      if (u.hostname === 'clean-saas.example') {
        if (u.pathname === '/robots.txt') {
          return new Response(
            'User-agent: *\nAllow: /\nUser-agent: GPTBot\nAllow: /\nSitemap: https://clean-saas.example/sitemap.xml\n',
            { status: 200, headers: { 'Content-Type': 'text/plain' } },
          )
        }
        if (u.pathname === '/llms.txt') {
          return new Response(
            '# Clean Edge AI SaaS\n\n> Short answer: Fast edge AI SaaS runtime.\n\n- [Docs](https://clean-saas.example/docs): Quickstart\n',
            { status: 200, headers: { 'Content-Type': 'text/markdown' } },
          )
        }
        if (u.pathname === '/sitemap.xml') {
          return new Response(
            '<?xml version="1.0" encoding="UTF-8"?><urlset><url><loc>https://clean-saas.example/</loc></url></urlset>',
            { status: 200, headers: { 'Content-Type': 'application/xml' } },
          )
        }
        return new Response(cleanHtml, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
          },
        })
      }

      // Empty CSR SPA (<div id="root"></div>) returning SPA HTML fallback on /llms.txt + blocking GPTBot
      const emptySpaHtml =
        '<!doctype html><html><head><title>App</title><meta property="og:image" content="/logo.svg" /></head><body><div id="root"></div><span data-x="undefined">[object Object]</span></body></html>'
      if (u.pathname === '/robots.txt') {
        return new Response('User-agent: GPTBot\nDisallow: /\n', {
          status: 200,
          headers: { 'Content-Type': 'text/plain' },
        })
      }
      return new Response(emptySpaHtml, {
        status: 200,
        headers: { 'Content-Type': 'text/html' },
      })
    })

    vi.stubGlobal('fetch', fetchMock)
    try {
      const goodRes = await app.request('https://aisaaskit.app/api/audit', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': '198.51.100.20',
        },
        body: JSON.stringify({ url: 'clean-saas.example' }),
      })
      expect(goodRes.status).toBe(200)
      const goodReport = (await goodRes.json()) as {
        ok: boolean
        targetUrl: string
        score: number
        grade: string
        cliCommand: string
        checks: Array<{ id: string; passed: boolean; kitFix: string }>
      }
      expect(goodReport.ok).toBe(true)
      expect(goodReport.targetUrl).toBe('https://clean-saas.example/')
      expect(goodReport.cliCommand).toBe(
        'npx aisaaskit qa seo --url https://clean-saas.example/',
      )
      expect(
        goodReport.checks.find((c) => c.id === 'zero_template_leak')?.kitFix,
      ).toBe('npx aisaaskit qa seo --url https://your-app.com')
      expect(goodReport.score).toBe(100)
      expect(goodReport.grade).toBe('A+')
      expect(goodReport.checks).toHaveLength(15)
      expect(goodReport.checks.every((c) => c.passed)).toBe(true)

      const spaRes = await app.request('https://aisaaskit.app/api/audit', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'cf-connecting-ip': '198.51.100.21',
        },
        body: JSON.stringify({ url: 'https://empty-spa.example' }),
      })
      expect(spaRes.status).toBe(200)
      const spaReport = (await spaRes.json()) as {
        ok: boolean
        score: number
        grade: string
        checks: Array<{ id: string; passed: boolean; detail: string }>
      }
      expect(spaReport.ok).toBe(true)
      expect(spaReport.grade).toBe('F')
      expect(spaReport.score).toBeLessThan(25)
      const byId = Object.fromEntries(spaReport.checks.map((c) => [c.id, c]))
      expect(byId.ssr_word_count?.passed).toBe(false)
      expect(byId.ssr_word_count?.detail).toContain('SPA')
      expect(byId.llms_txt?.passed).toBe(false)
      expect(byId.ai_crawlers_allowed?.passed).toBe(false)
      expect(byId.og_social_card?.passed).toBe(false)
      expect(byId.zero_template_leak?.passed).toBe(false)

      // Rate limit enforcement after 20 requests from the same IP
      let lastStatus = 200
      for (let i = 0; i < 21; i++) {
        const rlRes = await app.request('https://aisaaskit.app/api/audit', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'cf-connecting-ip': '198.51.100.99',
          },
          body: JSON.stringify({ url: 'clean-saas.example' }),
        })
        lastStatus = rlRes.status
      }
      expect(lastStatus).toBe(429)
    } finally {
      resetAuditRateLimiter()
      vi.unstubAllGlobals()
    }
  })

  it('serves /.well-known/mcp-registry-auth when MCP_REGISTRY_PUBLIC_KEY is configured and 404 when absent', async () => {
    const missingRes = await app.request('https://aisaaskit.app/.well-known/mcp-registry-auth')
    expect(missingRes.status).toBe(404)

    const pubKey = 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA='
    const res = await app.request(
      'https://aisaaskit.app/.well-known/mcp-registry-auth',
      {},
      { MCP_REGISTRY_PUBLIC_KEY: pubKey },
    )
    expect(res.status).toBe(200)
    expect(await res.text()).toBe(`v=MCPv1; k=ed25519; p=${pubKey}`)
  })

  it('renders Built with AISaaS Kit production ecosystem links on SSR homepage without nofollow', () => {
    const { html } = renderRoute('/')
    const expectedUrls = [
      'https://dtcshield.com',
      'https://challengecontract.com',
      'https://listvaro.com',
      'https://nametracingsheets.com',
    ]
    for (const url of expectedUrls) {
      const anchorPattern = new RegExp(`<a[^>]*href="${url.replace(/\./g, '\\.')}"[^>]*>`, 'i')
      const match = html.match(anchorPattern)
      expect(match, `missing homepage link for ${url}`).not.toBeNull()
      expect(match?.[0]).not.toMatch(/nofollow/i)
    }
    expect(html).toContain('Built with AISaaS Kit')
  })
})
