import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import app from '../server/index'
import { build, install } from '../public/js/builder.js'
import { faq, links, packages } from '../web/src/data/landing'
import { buildFaqPageJsonLd } from '@aisaaskit/kit/seo'
import { EXIT_CODES } from '@aisaaskit/core/contracts'

describe('CLI builder', () => {
  it('preserves the quickstart verbatim', () => {
    expect(build().commands.split('\n')[0]).toBe(install)
    expect(build().commands).not.toContain('deploy push')
    expect(build().code).not.toContain('sandboxAdapter')
  })
  it('matches the mounted capabilities and release settings', () => {
    const { commands, code } = build('report-app', true, 6, 0.12, true)
    expect(commands).toContain('cd report-app')
    expect(commands).toContain('app add agent --with-sandbox')
    expect(commands).toContain('--plan "$PLAN_ID"')
    expect(commands).not.toContain('production')
    expect(code).toContain('resolveSandbox: () => sandboxAdapter')
    expect(code).toContain('maxSteps: 6')
    expect(code).toContain('maxCostUsd: 0.12')
  })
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
    expect(packages.map((p) => p.metric)).toHaveLength(5)
    expect(Object.values(EXIT_CODES)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  })
  it('lists every canonical page once', () => {
    const xml = readFileSync('public/sitemap.xml', 'utf8')
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])).toEqual(
      ['/', ...links.map((l) => l.href)].map(
        (p) => 'https://aisaaskit.app' + p,
      ),
    )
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
      const page = await app.request('/', {}, env)
      expect(page.headers.get('X-Robots-Tag')).toBe(
        ENVIRONMENT === 'production' ? null : 'noindex, nofollow',
      )
      expect(page.headers.get('Cache-Control')).toContain('no-transform')
      expect(page.headers.get('Content-Security-Policy')).toContain(
        "script-src 'self';",
      )
      const robots = await app.request('/robots.txt', {}, env)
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
