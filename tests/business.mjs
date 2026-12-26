import { chromium } from 'playwright'
import { AxeBuilder } from '@axe-core/playwright'
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { install, createCmd } from '../shared/builder.ts'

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
  '/docs/workflows',
  '/docs/cli',
  '/docs/kit',
  '/docs/agent',
  '/docs/evals',
  '/docs/growth',
  '/packages',
  '/playground',
  '/pricing',
  '/audit',
]
const issues = []
const folder = '.aisaas/screenshots-' + url.hostname
try {
  if (full) await mkdir(folder, { recursive: true })
  for (const width of [1280, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width === 390 ? 844 : 900 },
      permissions: ['clipboard-read', 'clipboard-write'],
      extraHTTPHeaders: { 'X-AISaaS-QA': '1' },
    })
    const p = await context.newPage()
    p.setDefaultTimeout(7000)
    p.setDefaultNavigationTimeout(20000)
    let offline = false
    const setOfflineMode = async (value) => {
      offline = value
      await context.setOffline(value)
    }
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (e) => {
      if (e.type() === 'error') {
        if (offline && e.text().includes('ERR_INTERNET_DISCONNECTED')) return
        issues.push(e.text())
      }
    })
    p.on('response', (r) => {
      if (r.status() >= 400) issues.push([r.status(), r.url()])
    })
    p.on('requestfailed', (r) => {
      const err = r.failure()?.errorText ?? ''
      const reqPath = new URL(r.url()).pathname
      if (
        offline &&
        err === 'net::ERR_INTERNET_DISCONNECTED' &&
        (reqPath.startsWith('/img/') ||
          reqPath === '/favicon.png' ||
          reqPath === '/favicon.ico')
      ) {
        return
      }
      issues.push([r.url(), r.failure()])
    })
    for (const path of full
      ? pages
      : [
          '/',
          '/docs',
          '/docs/workflows',
          '/docs/growth',
          '/packages',
          '/playground',
          '/pricing',
          '/audit',
        ]) {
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

        const heroPanels = await p
          .locator('.audience .install code')
          .allTextContents()
        assert(heroPanels.includes(install))
        assert(heroPanels.includes(createCmd))
        assert(
          heroPanels.some((t) =>
            /Read https:\/\/aisaaskit.app\/SKILL.md/.test(t),
          ),
        )
        for (const text of heroPanels) {
          assert(!text.includes('&&'), 'Hero command contains &&: ' + text)
        }
        for (const group of await p.locator('[data-switch]').all()) {
          for (const b of await group.locator('[data-choice]').all()) {
            await b.click()
            const panel = group.locator('[data-panel]:visible')
            assert.equal(await panel.count(), 1)
            const copyButtons = await panel.locator('[data-copy]').all()
            assert(copyButtons.length >= 1)
            for (const btn of copyButtons) {
              await btn.click()
              const expectedCode = await btn.evaluate(
                (el) =>
                  el.closest('.snippet,.terminal,.install').querySelector('code')
                    .textContent,
              )
              assert(!expectedCode.includes('&&'))
              assert.equal(
                await p.evaluate(() => navigator.clipboard.readText()),
                expectedCode,
              )
            }
            assert(
              await p.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
            )
          }
        }
        await p.getByRole('button', { name: 'For Coding Agents' }).click()
        assert.match(
          await p
            .locator('.audience [data-panel]:visible .install code')
            .nth(1)
            .textContent(),
          /Read https:\/\/aisaaskit.app\/SKILL.md/,
        )
        await setOfflineMode(true)
        // A simulated build must work offline, including mid-typing copies.
        await p.click('.watch-cli')
        const player = p.locator('#play-cli')
        const demo = p.locator('#cli-demo')
        const current = demo.locator('.terminal[aria-hidden="false"]')
        const position = () =>
          demo.locator('progress').evaluate((el) => el.value)
        await p.waitForFunction(
          () => document.querySelector('#cli-demo progress').value > 0.03,
        )
        await player.click()
        const paused = await position()
        assert(paused > 0 && paused < 1)
        assert.equal(await player.textContent(), 'Play')
        await p.waitForTimeout(120)
        assert.equal(await position(), paused)
        await player.click()
        await p.waitForFunction(
          (n) => document.querySelector('#cli-demo progress').value > n,
          paused,
        )
        await current.locator('button').click()
        assert.equal(
          await p.evaluate(() => navigator.clipboard.readText()),
          await current.locator('code').textContent(),
        )
        assert.equal(await player.textContent(), 'Play')
        const height = (await demo.boundingBox()).height
        assert.equal(await p.locator('.synergy > a').count(), 4)
        assert.equal(await p.locator('.loop-grid > .loop-node').count(), 7)
        const steps = [
          'aisaaskit discover brief',
          'aisaaskit project init',
          'aisaaskit project add agent',
          'aisaaskit deploy push',
          'aisaaskit qa walkthrough',
          'aisaaskit ai eval run',
          'aisaaskit growth diagnose',
        ]
        for (const [i, cmd] of steps.entries()) {
          await demo.locator('.options button').nth(i).click()
          const text = await current.locator('code').textContent()
          assert(text.includes(cmd))
          assert(!text.includes('&&'))
          assert.equal((await demo.boundingBox()).height, height)
          assert.equal(await position(), i + 1)
        }
        assert.equal(await player.textContent(), 'Replay')
        await player.click()
        await p.waitForSelector('#cli-demo .typing[aria-hidden="false"]')
        assert((await position()) < 1)
        await player.click()
        const start = async () => {
          await p.click('#run')
          await p.waitForSelector('#approve')
          assert.deepEqual(await p.locator('#events li').allTextContents(), [
            'tool_input_available',
            'tool_approval_requested',
          ])
          assert.equal((await p.textContent('#risk')).trim(), 'Medium risk')
          assert(!(await p.locator('#download').isVisible()))
        }
        await start()
        await p.click('#deny')
        assert.match(await p.textContent('#events'), /declined/)
        assert(!(await p.locator('#download').isVisible()))
        for (const note of ['Ready for review', "<b>Owner's note</b>"]) {
          await start()
          if (note !== 'Ready for review') {
            await p.click('#edit')
            await p.fill('#note', note)
            assert.equal(await p.locator('#command b').count(), 0)
          }
          await p.click('#approve')
          await p.waitForSelector('#download')
          assert.match(
            await p.textContent('#events'),
            /tool_output_delta.*stdout[\s\S]*file_created/,
          )
          assert.equal(await p.textContent('#events samp'), note + '\n')
          const [download] = await Promise.all([
            p.waitForEvent('download'),
            p.click('#download'),
          ])
          assert.equal(download.suggestedFilename(), 'report.txt')
          assert.equal(
            await readFile(await download.path(), 'utf8'),
            note + '\n',
          )
        }
        await setOfflineMode(false)
        await p.click('summary')
        assert(
          await p
            .locator('details')
            .first()
            .evaluate((d) => d.open),
        )
      }
      if (width === 390 && (path === '/' || path === '/docs')) {
        const toggle = p.locator(path === '/' ? '.menu' : '.contents')
        const panel = p.locator(path === '/' ? '#nav' : '#docs-nav')
        const scrim = p.locator('.scrim')
        for (const action of ['backdrop', 'escape']) {
          await toggle.click()
          assert((await panel.isVisible()) && (await scrim.isVisible()))
          assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
          assert(
            await panel.evaluate(
              (el) =>
                getComputedStyle(el).boxShadow !== 'none' &&
                el.getBoundingClientRect().bottom < innerHeight,
            ),
          )
          if (action === 'backdrop') await p.mouse.click(180, 810)
          else await p.keyboard.press('Escape')
          assert(!(await panel.isVisible()) && !(await scrim.isVisible()))
          assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
        }
      }
      if (path === '/docs/workflows') {
        assert.equal(await p.locator('article section h3').count(), 7)
        assert.equal(await p.locator('#skills-matrix + p + dl dt').count(), 16)
        for (const text of await p.locator('.snippet code').allTextContents()) {
          assert(!text.includes('&&'), 'Workflow snippet contains &&: ' + text)
        }
      }
      if (path === '/docs/growth') {
        assert.equal(await p.locator('#loop-levels tbody tr').count(), 4)
        assert.equal(await p.locator('#distribution').count(), 1)
        assert.equal(await p.locator('#evolution').count(), 1)
        for (const text of await p.locator('.snippet code').allTextContents()) {
          assert(!text.includes('&&'), 'Growth snippet contains &&: ' + text)
        }
      }
      if (path === '/packages') {
        for (const text of await p.locator('.snippet code').allTextContents()) {
          assert(!text.includes('&&'))
          assert(!text.includes('npm i -g @aisaaskit/cli'))
        }
        for (const [name, target] of [
          ['Codex', 'codex'],
          ['Claude Code', 'claude'],
          ['Cursor', 'cursor'],
          ['OpenCode', '.opencode/skills'],
        ]) {
          const button = p.getByRole('button', { name, exact: true })
          await button.click()
          assert.equal(await button.getAttribute('aria-pressed'), 'true')
          const snippet = p.locator('#skills .snippet:visible')
          const expected = 'aisaaskit skill install --agent ' + target
          assert.equal(
            await snippet.locator('code').textContent(),
            expected + ' --dry-run --json\n' + expected + ' --json',
          )
          await snippet.locator('button').click()
          assert.equal(
            await p.evaluate(() => navigator.clipboard.readText()),
            await snippet.locator('code').textContent(),
          )
          if (width === 390) {
            const pre = snippet.locator('pre')
            await p.waitForFunction(() =>
              document
                .querySelector('#skills [data-panel]:not([hidden]) pre')
                ?.classList.contains('scrollable'),
            )
            assert(
              await pre.evaluate(
                (el) =>
                  el.scrollWidth > el.clientWidth &&
                  getComputedStyle(el).maskImage !== 'none',
              ),
            )
            await pre.evaluate((el) => (el.scrollLeft = el.scrollWidth))
            await p.waitForFunction(
              () =>
                !document
                  .querySelector('#skills [data-panel]:not([hidden]) pre')
                  ?.classList.contains('scrollable'),
            )
          }
        }
      }
      if (path === '/playground') {
        await setOfflineMode(true)
        await p.selectOption('[name=storage]', 'd1')
        assert.match(
          await p.textContent('#storage-code code'),
          /createSqlWorkspaceFS/,
        )
        await p.check('[name=minimal]')
        assert.equal(await p.inputValue('[name=storage]'), 'memory')
        assert.match(await p.textContent('#commands code'), /--minimal/)
        assert.match(
          await p.textContent('#storage-code code'),
          /getFallbackMemoryWorkspace/,
        )
        await p.uncheck('[name=minimal]')
        assert.equal(await p.inputValue('[name=storage]'), 'd1')
        await p.selectOption('[name=storage]', 'memory')
        assert(await p.isChecked('[name=minimal]'))
        await p.selectOption('[name=storage]', 'r2')
        assert(!(await p.isChecked('[name=minimal]')))
        assert.match(
          await p.textContent('#storage-code code'),
          /createR2WorkspaceFS/,
        )
        await p.fill('[name=project]', 'last-good')
        const previous = await p.textContent('#commands code')
        await p.fill('[name=project]', 'demo;id')
        assert(await p.locator('#commands').isVisible())
        assert.equal(await p.textContent('#commands code'), previous)
        assert(await p.locator('[role=alert]').isVisible())
        assert(
          await p.locator('[aria-label="Generated setup"].paused').isVisible(),
        )
        await p.fill('[name=project]', 'paper-app')
        assert.equal(await p.textContent('[role=alert]'), '')
        assert.equal(await p.locator('.paused').count(), 0)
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
        await setOfflineMode(false)
      }
      if (path === '/pricing' || path === '/audit') {
        assert(types.includes('FAQPage'))
        const faqSelector = path === '/pricing' ? '#pricing-faq details' : '#audit-faq details'
        assert(
          await p.evaluate((sel) => {
            const schema = [
              ...document.querySelectorAll(
                'script[type="application/ld+json"]',
              ),
            ]
              .map((n) => JSON.parse(n.textContent))
              .find((x) => x['@type'] === 'FAQPage')
            const visible = [...document.querySelectorAll(sel)]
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
          }, faqSelector),
        )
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
