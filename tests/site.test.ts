import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import app from '../server/index'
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
import { PRICING_FAQ } from '../web/src/pages/PricingPage'
import { PRERENDER_ROUTES, ROUTE_META, renderRouteHeadHtml } from '../web/src/lib/seo'
import { buildFaqPageJsonLd, extractJsonLdBlocks } from '@aisaaskit/kit/seo'
import { EXIT_CODES } from '@aisaaskit/core/contracts'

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
    expect(version).toBe('0.3.30')
    for (const name of ['core', 'kit']) {
      const installed = JSON.parse(
        readFileSync(
          'node_modules/@aisaaskit/' + name + '/package.json',
          'utf8',
        ),
      )
      expect(installed.version).toBe('0.3.30')
    }
    const names = packages.map((p) => p.metric)
    expect(names).toHaveLength(7)
    expect(names).toContain('aisaaskit')
    expect(names).toContain('create-aisaaskit')
    expect(names).toContain('@aisaaskit/cli')
    expect(
      packages.find((p) => p.metric === '@aisaaskit/extractors')?.version,
    ).toBe('0.1.1')
    expect(skills).toHaveLength(14)
    expect(skills.map(([name]) => name)).toEqual([
      'aisaaskit-site-discovery',
      'aisaaskit-dev',
      'aisaaskit-app-walkthrough',
      'aisaaskit-intake-triage',
      'aisaaskit-competitor-research',
      'aisaaskit-topic-research',
      'wf-saas-qa-repair',
      'wf-sdk-cli-qa-repair',
      'aisaaskit-ui-craft',
      'seo-geo-component-guard',
      'aisaaskit-game-release',
      'aisaaskit-ml-loop',
      'wf-saas-growth-conversion',
      'wf-meta-skill-workflow-evolve',
    ])
    expect(Object.values(EXIT_CODES)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })
  it('lists every canonical page once including /docs/workflows, /docs/growth and /pricing', () => {
    const xml = readFileSync('public/sitemap.xml', 'utf8')
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(locs).toHaveLength(11)
    expect(locs).toContain('https://aisaaskit.app/docs/workflows')
    expect(locs).toContain('https://aisaaskit.app/docs/growth')
    expect(locs).toContain('https://aisaaskit.app/pricing')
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
    expect(skillDoc).toContain('v0.3.30')
    expect(skillDoc).toContain('aisaaskit-dev')
    expect(skillDoc).toContain('@aisaaskit/kit/credits')
    expect(skillDoc).toContain('@aisaaskit/kit/commerce')
    expect(skillDoc).toContain('@aisaaskit/kit/email')
    expect(skillDoc).toContain('aisaaskit wiki query')
    expect(skillDoc).toContain('aisaaskit growth cred')
    expect(skillDoc).toContain('aisaaskit ai capabilities show')
    expect(skillDoc).toContain('aisaaskit ai sandbox costs')
    expect(skillDoc).toContain('aisaaskit schema env.diff --compact --json')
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
    expect(llmsDoc).toContain('v0.3.30')
    expect(llmsDoc).toContain('@aisaaskit/extractors')
    expect(llmsDoc).toContain('v0.1.1')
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
    const readmeDoc = readFileSync('README.md', 'utf8')
    const agentsDoc = readFileSync('AGENTS.md', 'utf8')
    const lockDoc = readFileSync('aisaas.lock', 'utf8')
    expect(readmeDoc).not.toMatch(/astro/i)
    expect(readmeDoc).not.toContain('convee')
    expect(readmeDoc).toContain('https://github.com/aisaaskit/aisaas')
    expect(agentsDoc).not.toMatch(/astro/i)
    expect(agentsDoc).not.toContain('convee')
    expect(lockDoc).toContain('cli_version: 0.3.30')
    expect(lockDoc).toContain('sdk_version: 0.3.30')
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
      expect(meta.description.length, `${route} desc min`).toBeGreaterThanOrEqual(50)
      expect(meta.description.length, `${route} desc max`).toBeLessThanOrEqual(160)
      const head = renderRouteHeadHtml(route)
      expect(head).toContain('application/ld+json')
      expect(head).toContain('"@type":"Organization"')
      const jsonLdBlocks = extractJsonLdBlocks(head)
      if (route !== '/404') {
        expect(head).toContain(
          '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />',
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
    const robots = readFileSync('public/robots.txt', 'utf8')
    for (const bot of [
      'GPTBot',
      'OAI-SearchBot',
      'ChatGPT-User',
      'ClaudeBot',
      'PerplexityBot',
      'Google-Extended',
    ]) {
      expect(robots).toContain(`User-agent: ${bot}`)
    }
    const sitemap = readFileSync('public/sitemap.xml', 'utf8')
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
    expect(imageLocs).toHaveLength(11)
    expect(imageLocs.every((u) => u === 'https://aisaaskit.app/og.png')).toBe(true)
    expect(imageTitles).toHaveLength(11)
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
        "connect-src 'self' https://cloudflareinsights.com;",
      )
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
      ).toMatchObject({ ok: true, env: ENVIRONMENT, version: '0.3.30' })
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
          properties: { path: '/playground' },
        }),
      },
      env,
    )
    expect(trackRes.status).toBe(200)
    const trackBody = (await trackRes.json()) as { ok: boolean; accepted: string[] }
    expect(trackBody.ok).toBe(true)
    expect(trackBody.accepted).toHaveLength(1)

    const cardRes = await app.request(
      'https://aisaaskit.app/.well-known/mcp/server-card.json',
      {},
      env,
    )
    expect(cardRes.status).toBe(200)
    const card = (await cardRes.json()) as {
      serverInfo?: { name?: string }
      name?: string
      tools?: Array<{ name: string }>
    }
    expect(card.serverInfo?.name ?? card.name).toBe('aisaaskit-docs')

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
    expect(initJson.result.serverInfo.version).toBe('0.3.30')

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
    expect(pkgCallJson.result.structuredContent.version).toBe('0.3.30')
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

  it('prerenders all 12 routes with single h1, GitHub links, GTM wedge, commercial docs and /pricing FAQ JSON-LD parity', () => {
    expect(PRERENDER_ROUTES).toHaveLength(12)
    expect(PRERENDER_ROUTES).toContain('/pricing')

    for (const route of PRERENDER_ROUTES) {
      const { html, head } = renderRoute(route)
      const h1Matches = html.match(/<h1[\s>]/g) ?? []
      expect(h1Matches, `${route} single h1`).toHaveLength(1)
      expect(html, `${route} GitHub trust link`).toContain(
        'https://github.com/aisaaskit/aisaas',
      )
      expect(html, `${route} no stale --only aisaas-dev`).not.toContain(
        '--only aisaas-dev',
      )
      expect(head.length).toBeGreaterThan(100)
    }

    const homeHtml = renderRoute('/').html
    expect(homeHtml).toContain('Ship &amp; Autonomously Grow')
    expect(homeHtml).toContain('Profitable AI SaaS')
    expect(homeHtml).toContain('$5/mo edge runtime')
    expect(homeHtml).toContain('npx aisaaskit qa seo https://your-app.com')

    const pricingHtml = renderRoute('/pricing').html
    expect(pricingHtml).toContain('data-geo-block="answer-card"')
    expect(pricingHtml).toContain('$0')
    expect(pricingHtml).toContain('Hobby')
    expect(pricingHtml).toContain('Pro Indie')
    expect(pricingHtml).toContain('$29')
    expect(pricingHtml).toContain('70%')
    expect(pricingHtml).toContain('Studio Fleet')
    expect(pricingHtml).toContain('$99')
    expect(pricingHtml).toContain('Enterprise / Self-Hosted')
    expect(pricingHtml).toContain('$399')
    expect(pricingHtml).toContain('Patrol &amp; Eval Credit Packs')
    expect(pricingHtml).toContain('$10')
    expect(pricingHtml).toContain('250 credits')
    expect(pricingHtml).toContain('Vertical Production Blueprints')
    expect(pricingHtml).toContain('$149–$299')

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
    expect(cliHtml).toContain('aisaaskit wiki')
    expect(cliHtml).toContain('wiki eval')
    expect(cliHtml).toContain('growth keyword-expand')
    expect(cliHtml).toContain('growth seo-matrix')
    expect(cliHtml).toContain('growth geo-evolve')
    expect(cliHtml).toContain('growth cred')
    expect(cliHtml).toContain('aisaaskit mail')

    const pkgHtml = renderRoute('/packages').html
    const playgroundHtml = renderRoute('/playground').html
    expect(pkgHtml).toContain('--only aisaaskit-dev')
    expect(playgroundHtml).toContain('--only aisaaskit-dev')
  })
})
