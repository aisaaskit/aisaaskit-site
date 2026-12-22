import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const url = new URL(process.env.AISAAS_JOURNEY_URL)
assert(['127.0.0.1', 'localhost'].includes(url.hostname))
assert.equal(url.searchParams.get('utm_source'), 'qa')
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_BIN || process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
})
const steps = []
const pass = (id) => steps.push({ id, passed: true })
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 880 } })
  p.setDefaultTimeout(7000)
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const res = await p.goto(url.href)
  assert.match(res.headers()['x-robots-tag'] || '', /noindex/)
  const sample = '# Example\nRead more at https://example.com'
  await p.fill('#tool-input', sample)
  await p.click('#tool-form button[type=submit]')
  await p.waitForSelector('#analysis-result h3')
  assert.match(await p.textContent('#analysis-result h3'), /70\/100/)
  pass('anonymous')
  const probe = (path, body = {}) =>
    p.evaluate(
      async ([path, body]) =>
        (
          await fetch('/api/' + path, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-AISaaS-QA': '1',
              'X-Visitor-Id': localStorage.aisaasVisitor,
            },
            body: JSON.stringify(body),
          })
        ).status,
      [path, body],
    )
  assert.equal(await probe('billing/demo'), 401)
  assert.equal(await probe('tool/analyze', { input: '' }), 400)
  await p.click('#register')
  await p.waitForSelector('#secret:visible')
  const key = await p.textContent('#secret')
  assert.equal(key.length, 36)
  pass('register')
  assert.equal(await probe('billing/export', { input: sample }), 403)
  await p.click('#upgrade')
  await p.waitForSelector('#export:visible')
  assert.equal(await probe('billing/demo'), 200)
  pass('upgrade')
  await p.click('#logout')
  await p.waitForSelector('#login:visible')
  assert.equal(await probe('billing/export', { input: sample }), 403)
  pass('logout')
  assert.equal(await probe('auth/login', { key: 'invalid' }), 401)
  pass('negative')
  await p.fill('#key', key)
  await p.click('#login')
  await p.waitForSelector('#export:visible')
  pass('login')
  const [download] = await Promise.all([
    p.waitForEvent('download'),
    p.click('#export'),
  ])
  assert.equal(
    await readFile(await download.path(), 'utf8'),
    'Score,Words\n70,6\n',
  )
  await p.reload()
  await p.waitForSelector('#export:visible')
  assert.deepEqual(errors, [])
  pass('export')
  const counts = await p.evaluate(
    async () =>
      await (
        await fetch('/api/qa/counts', {
          headers: { 'x-visitor-id': localStorage.aisaasVisitor },
        })
      ).json(),
  )
  assert.deepEqual(
    counts.map((row) => row.name),
    [
      'page_engaged',
      'tool_started',
      'tool_generated',
      'signed_in',
      'upgrade_intent',
      'demo_paid',
      'csv_exported',
    ],
  )
  assert.equal(counts.find((row) => row.name === 'demo_paid').count, 1)
  assert.equal(counts.find((row) => row.name === 'upgrade_intent').count, 2)
  pass('tracking')
  console.log(JSON.stringify({ steps }))
} finally {
  await browser.close()
}
