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
} from '../public/js/builder.js'
import { faq, links, packages, skills, version } from '../web/src/data/landing'
import { examples } from '../web/src/data/examples'
import { buildFaqPageJsonLd } from '@aisaaskit/kit/seo'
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
    expect(code).toContain('maxSteps: 6')
    expect(code).toContain('maxCostUsd: 0.12')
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
    expect(version).toBe('0.3.11')
    for (const name of ['core', 'kit']) {
      const installed = JSON.parse(
        readFileSync(
          'node_modules/@aisaaskit/' + name + '/package.json',
          'utf8',
        ),
      )
      expect(installed.version).toMatch(/^\d+\.\d+\.\d+/)
    }
    const names = packages.map((p) => p.metric)
    expect(names).toHaveLength(7)
    expect(names).toContain('aisaaskit')
    expect(names).toContain('create-aisaaskit')
    expect(names).toContain('@aisaaskit/cli')
    expect(skills).toHaveLength(9)
    expect(Object.values(EXIT_CODES)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })
  it('lists every canonical page once including /docs/workflows and /docs/growth', () => {
    const xml = readFileSync('public/sitemap.xml', 'utf8')
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])
    expect(locs).toHaveLength(10)
    expect(locs).toContain('https://aisaaskit.app/docs/workflows')
    expect(locs).toContain('https://aisaaskit.app/docs/growth')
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
    expect(skillDoc).toContain('v0.3.11')
    expect(skillDoc).toContain('aisaaskit schema env.diff --compact --json')
    expect(skillDoc).toContain('aisaaskit ai sandbox verify')
    expect(skillDoc).toContain('aisaaskit qa mcp')
    expect(skillDoc).toContain('aisaaskit growth distribution sync-prs')
    expect(skillDoc).not.toContain('npm i -g @aisaaskit/cli')
    expect(skillDoc).not.toMatch(/aisaaskit (app|agent|control|context|ticket|promote) /)
    expect(skillDoc).not.toContain('--app ')
    expect(skillDoc).not.toContain('AgentChat.astro')
    expect(skillDoc).not.toMatch(/```sh[\s\S]*?&&[\s\S]*?```/)
    const llmsDoc = readFileSync('public/llms.txt', 'utf8')
    expect(llmsDoc).toContain('v0.3.11')
    expect(llmsDoc).toContain('ai sandbox verify')
    expect(llmsDoc).toContain('qa mcp')
    expect(llmsDoc).toContain('React 19')
    expect(llmsDoc).not.toContain('Astro UI blocks')
    expect(llmsDoc).not.toContain('AgentChat.astro')
  })
  it('keeps FAQ markup in sync', () => {
    expect(buildFaqPageJsonLd(faq).mainEntity).toEqual(
      faq.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    )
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
      expect(page.headers.get('Content-Security-Policy')).toContain(
        "script-src 'self';",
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
      ).toMatchObject({ ok: true, env: ENVIRONMENT })
    },
  )
})
