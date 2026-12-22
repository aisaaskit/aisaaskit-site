import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { install } from '../public/js/builder.js'

const url = new URL(process.env.AISAAS_JOURNEY_URL)
assert(
  ['127.0.0.1', 'localhost', 'sandbox.aisaaskit.app', 'aisaaskit.app'].includes(
    url.hostname,
  ),
)
assert.equal(url.searchParams.get('utm_source'), 'qa')
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_BIN || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
})
const steps = []
const pass = (id) => steps.push({ id, passed: true })
const full = process.env.SITE_AUDIT === '1'
const pages = [
  '/',
  '/docs',
  '/docs/cli',
  '/docs/kit',
  '/docs/agent',
  '/docs/evals',
  '/packages',
  '/playground',
]
const issues = []
const folder = '.aisaas/screenshots-' + url.hostname
try {
  if (full) await mkdir(folder, { recursive: true })
  for (const width of [1280, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
      extraHTTPHeaders: { 'X-AISaaS-QA': '1' },
    })
    const p = await context.newPage()
    p.setDefaultTimeout(7000)
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') issues.push(e.text())
    })
    p.on('response', (r) => {
      if (r.status() >= 400) issues.push([r.status(), r.url()])
    })
    p.on('requestfailed', (r) => issues.push([r.url(), r.failure()]))
    for (const path of full ? pages : ['/', '/docs', '/playground']) {
      const res = await p.goto(new URL(path + '?utm_source=qa', url).href)
      assert.equal(res.status(), 200, path)
      assert.equal(
        res.headers()['x-robots-tag']?.includes('noindex') ?? false,
        url.hostname !== 'aisaaskit.app',
      )
      assert.match(
        res.headers()['content-security-policy'],
        /script-src 'self'/,
      )
      await p.evaluate(() => document.fonts.ready)
      assert.equal(await p.locator('h1').count(), 1)
      assert.equal(
        await p.locator('link[rel=canonical]').getAttribute('href'),
        'https://aisaaskit.app' + path,
      )
      assert.equal(
        await p
          .locator('script:not([src]):not([type="application/ld+json"])')
          .count(),
        0,
      )
      assert((await p.title()).length <= 60)
      for (const tag of [
        'meta[name=description]',
        'meta[property="og:image"]',
        'meta[name="twitter:image"]',
      ])
        assert(await p.locator(tag).getAttribute('content'))
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + ' overflow at ' + path,
      )
      const types = await p
        .locator('script[type="application/ld+json"]')
        .evaluateAll((nodes) =>
          nodes.map((n) => JSON.parse(n.textContent)['@type']),
        )
      assert(types.includes('Organization'))
      if (path.startsWith('/docs')) assert(types.includes('TechArticle'))
      if (full) {
        await p.screenshot({
          path:
            folder +
            '/' +
            width +
            '-' +
            (path.slice(1).replace('/', '-') || 'home') +
            '.png',
          fullPage: true,
        })
        const result = await new AxeBuilder({ page: p })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
          .analyze()
        for (const v of result.violations)
          issues.push([
            width,
            path,
            v.id,
            v.nodes.slice(0, 3).map((n) => n.target),
          ])
      }
      if (path === '/') {
        assert(
          types.includes('FAQPage') && types.includes('SoftwareApplication'),
        )
        assert(
          await p.evaluate(() => {
            const schema = [
              ...document.querySelectorAll(
                'script[type="application/ld+json"]',
              ),
            ]
              .map((n) => JSON.parse(n.textContent))
              .find((x) => x['@type'] === 'FAQPage')
            const visible = [...document.querySelectorAll('details')]
            return (
              visible.length === schema.mainEntity.length &&
              visible.every(
                (d, i) =>
                  d.querySelector('summary').textContent ===
                    schema.mainEntity[i].name &&
                  d.querySelector('p').textContent ===
                    schema.mainEntity[i].acceptedAnswer.text,
              )
            )
          }),
        )
        if (width === 390) {
          await p.click('.menu')
          assert(await p.locator('#nav').isVisible())
          await p.keyboard.press('Escape')
          assert(!(await p.locator('#nav').isVisible()))
        }
        await p.click('.install button')
        assert.equal(
          await p.evaluate(() => navigator.clipboard.readText()),
          install,
        )
        for (const group of await p.locator('[data-switch]').all()) {
          for (const b of await group.locator('[data-choice]').all()) {
            await b.click()
            const panel = group.locator('[data-panel]:visible')
            assert.equal(await panel.count(), 1)
            await panel.locator('button').click()
            assert.equal(
              await p.evaluate(() => navigator.clipboard.readText()),
              await panel.locator('code').textContent(),
            )
            assert(
              await p.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
            )
          }
        }
        await p.click('summary')
        assert(
          await p
            .locator('details')
            .first()
            .evaluate((d) => d.open),
        )
      }
      if (path === '/docs' && width === 390) {
        await p.click('.contents')
        assert(await p.locator('#docs-nav').isVisible())
        await p.click('.contents')
        assert(!(await p.locator('#docs-nav').isVisible()))
      }
      if (path === '/playground') {
        await context.setOffline(true)
        await p.fill('[name=project]', 'demo;id')
        assert(!(await p.locator('#commands').isVisible()))
        await p.fill('[name=project]', 'paper-app')
        await p.fill('[name=steps]', '7')
        await p.fill('[name=cost]', '0.42')
        await p.check('[name=sandbox]')
        await p.check('[name=release]')
        assert.match(
          await p.textContent('#commands code'),
          /cd paper-app[\s\S]+--with-sandbox[\s\S]+deploy push/,
        )
        assert.match(
          await p.textContent('#agent code'),
          /maxSteps: 7[\s\S]+maxCostUsd: 0.42[\s\S]+resolveSandbox/,
        )
        await p.click('#agent button')
        assert.equal(
          await p.evaluate(() => navigator.clipboard.readText()),
          await p.textContent('#agent code'),
        )
        await p.click('[type=reset]')
        await p.waitForFunction(
          () =>
            !document
              .querySelector('#agent code')
              .textContent.includes('resolveSandbox'),
        )
        await context.setOffline(false)
      }
      pass(width + path.replaceAll('/', '-'))
    }
    await context.close()
  }
  assert.deepEqual(issues, [])
  console.log(JSON.stringify({ steps }))
} finally {
  await browser.close()
}
