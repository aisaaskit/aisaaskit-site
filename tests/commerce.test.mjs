import { afterEach, it, expect, vi } from 'vitest'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { createHash, createHmac } from 'node:crypto'
import { Hono } from 'hono'
import { registerCommerce } from '../server/commerce'

const app = new Hono()
registerCommerce(app)
const origin = 'https://test.invalid'
const request = (path, env, options = {}) =>
  app.request(origin + path, options, env)
afterEach(() => vi.unstubAllGlobals())

function createTestDb() {
  const db = new DatabaseSync(':memory:')
  db.exec(
    'CREATE TABLE accounts(id TEXT PRIMARY KEY, pro INTEGER DEFAULT 0); CREATE TABLE sessions(id TEXT PRIMARY KEY,account TEXT,expires INTEGER);',
  )
  db.exec(readFileSync('database/migrations/0001_init.sql', 'utf8'))
  db.exec(readFileSync('database/migrations/0003_commerce.sql', 'utf8'))
  db.exec(readFileSync('database/migrations/0004_user_center.sql', 'utf8'))
  db.exec(readFileSync('database/migrations/0005_paddle_subscriptions.sql', 'utf8'))
  const DB = {
    prepare(sql) {
      const s = db.prepare(sql)
      return {
        bind(...args) {
          return {
            run: () => s.run(...args),
            first: () => s.get(...args) ?? null,
            all: () => ({ results: s.all(...args) }),
          }
        },
      }
    },
    batch: (list) => list.map((s) => s.run()),
  }
  return { db, DB }
}

function extractCookieHeader(response) {
  const rawList =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie')].filter(Boolean)
  return rawList.map((entry) => entry.split(';')[0]).join('; ')
}

it('fails closed without credentials and on invalid state', async () => {
  const outbound = vi.fn()
  vi.stubGlobal('fetch', outbound)
  expect((await request('/api/auth/google', {})).status).toBe(503)
  expect(
    (
      await request(
        '/api/auth/google/callback?code=a&state=x',
        { GOOGLE_CLIENT_ID: 'test', GOOGLE_CLIENT_SECRET: 'test' },
        { headers: { cookie: '__Host-oauth=random' } },
      )
    ).status,
  ).toBe(400)
  expect(
    (
      await request(
        '/api/billing/checkout',
        { ENVIRONMENT: 'production' },
        { method: 'POST' },
      )
    ).status,
  ).toBe(503)
  expect(outbound).not.toHaveBeenCalled()
})

it('binds sandbox checkout to the signed-in account and handles replay and refund', async () => {
  const { db, DB } = createTestDb()
  try {
    const env = {
      DB,
      GOOGLE_CLIENT_ID: 'fixture',
      GOOGLE_CLIENT_SECRET: 'fixture',
      ENVIRONMENT: 'sandbox',
      PADDLE_ENV: 'sandbox',
      PADDLE_API_KEY: 'fixture',
      PADDLE_CLIENT_TOKEN: 'test_fixture',
      PADDLE_PRICE_ID: 'pri_fixture',
      PADDLE_WEBHOOK_SECRET: 'fixture',
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts) => {
        if (url === 'https://oauth2.googleapis.com/token') {
          expect(opts.body.get('code_verifier').length).toBeGreaterThan(42)
          return Response.json({ access_token: 'fixture' })
        }
        if (url === 'https://openidconnect.googleapis.com/v1/userinfo')
          return Response.json({ sub: 'fixture', email_verified: true })
        if (url === 'https://sandbox-api.paddle.com/transactions') {
          expect(JSON.parse(opts.body).items[0].price_id).toBe('pri_fixture')
          return Response.json({ data: { id: 'txn_fixture' } })
        }
        throw Error('Unexpected network call')
      }),
    )
    const login = await request('/api/auth/google', env)
    const authLocation = new URL(login.headers.get('location'))
    expect(authLocation.searchParams.get('scope')).toBe('openid email profile')
    const state = authLocation.searchParams.get('state')
    const returned = await request(
      '/api/auth/google/callback?code=test&state=' + state,
      env,
      { headers: { cookie: login.headers.get('set-cookie').split(';')[0] } },
    )
    expect(returned.status).toBe(302)
    expect(returned.headers.get('location')).toBe('/account')
    const cookie = returned.headers.get('set-cookie').match(/mp=[a-f0-9-]+/)[0]
    const order = await request('/api/billing/checkout', env, {
      method: 'POST',
      headers: { origin, cookie },
    })
    expect(order.headers.get('content-security-policy')).toContain(
      'https://cdn.paddle.com',
    )
    expect((await order.json()).url).toBe(
      origin + '/api/billing/pay?_ptxn=txn_fixture',
    )
    const payPage = await request('/api/billing/pay?_ptxn=txn_fixture', env, {
      headers: { cookie },
    })
    expect(payPage.status).toBe(200)
    expect(payPage.headers.get('content-security-policy')).toContain(
      'https://sandbox-cdn.paddle.com',
    )
    const payHtml = await payPage.text()
    expect(payHtml).toContain('src="/js/paddle-pay.js"')
    expect(payHtml).toContain('https://sandbox-cdn.paddle.com/paddle/v2/paddle.js')
    expect(payHtml).toContain('data-client-token="test_fixture"')
    expect(payHtml).toContain('data-transaction-id="txn_fixture"')
    expect(payHtml).toContain('data-paddle-env="sandbox"')
    expect(payHtml).toContain('data-success-url="https://test.invalid/account"')
    expect(payHtml).not.toMatch(/<script(?:\s[^>]*)?>[^<]+<\/script>/i)
    const status = () => db.prepare('SELECT pro FROM accounts').get().pro
    expect(status()).toBe(0)
    const webhook = async (
      event_id,
      event_type,
      data,
      secret = 'fixture',
      ts = Math.floor(Date.now() / 1000),
    ) => {
      const body = JSON.stringify({
        event_id,
        event_type,
        data,
        occurred_at: new Date().toISOString(),
      })
      const mac = createHmac('sha256', secret)
        .update(ts + ':' + body)
        .digest('hex')
      return (
        await request('/api/billing/webhook', env, {
          method: 'POST',
          headers: { 'Paddle-Signature': 'ts=' + ts + ';h1=' + mac },
          body,
        })
      ).status
    }
    const payment = {
      id: 'txn_fixture',
      status: 'completed',
      items: [{ price: { id: 'pri_fixture' } }],
    }
    const paid = 'transaction.completed'
    expect(await webhook('pay', paid, payment, 'wrong')).toBe(401)
    expect(await webhook('pay', paid, payment, 'fixture', 1)).toBe(401)
    expect(await webhook('pay', paid, { ...payment, items: [] })).toBe(400)
    expect(status()).toBe(0)
    expect(await webhook('pay', paid, payment)).toBe(200)
    expect(await webhook('pay', paid, payment)).toBe(200)
    expect(status()).toBe(1)
    expect(db.prepare('SELECT count(*) n FROM paddle_events').get().n).toBe(1)
    const refund = {
      id: 'adj_fixture',
      transaction_id: 'txn_fixture',
      status: 'approved',
      action: 'refund',
    }
    expect(await webhook('refund', 'adjustment.updated', refund)).toBe(200)
    expect(await webhook('late', paid, payment)).toBe(200)
    expect(
      db
        .prepare(
          'SELECT event_name FROM first_party_events WHERE is_internal=1 ORDER BY rowid',
        )
        .all()
        .map((r) => r.event_name),
    ).toEqual([
      'signed_in',
      'upgrade_intent',
      'payment_confirmed',
      'payment_revoked',
    ])
    expect(status()).toBe(0)
  } finally {
    db.close()
  }
})

it('serves guest 200 auth status, persists Google profile + ?next=, updates profile, and gates sandbox billing', async () => {
  const { db, DB } = createTestDb()
  try {
    const env = {
      DB,
      GOOGLE_CLIENT_ID: 'fixture',
      GOOGLE_CLIENT_SECRET: 'fixture',
      ENVIRONMENT: 'sandbox',
    }

    // 1. Guest /api/auth/status ALWAYS returns 200 (never 401)
    const guestStatusRes = await request('/api/auth/status', env)
    expect(guestStatusRes.status).toBe(200)
    const guestStatus = await guestStatusRes.json()
    expect(guestStatus.authenticated).toBe(false)
    expect(guestStatus.google_oauth_configured).toBe(true)
    expect(guestStatus.environment).toBe('sandbox')
    expect(guestStatus.account).toBeUndefined()

    // Guest /api/account/me requires session
    expect((await request('/api/account/me', env)).status).toBe(401)

    // 2. Google OAuth PKCE callback saves account_profiles and honors ?next=
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === 'https://oauth2.googleapis.com/token') {
          return Response.json({ access_token: 'tok_user' })
        }
        if (url === 'https://openidconnect.googleapis.com/v1/userinfo') {
          return Response.json({
            sub: 'user-42',
            email_verified: true,
            email: 'alex@gmail.com',
            name: 'Alex Rivera',
            picture: 'https://lh3.googleusercontent.com/a/avatar',
          })
        }
        throw Error('Unexpected network call: ' + url)
      }),
    )

    const loginRes = await request('/api/auth/google?next=%2Faccount', env)
    expect(loginRes.status).toBe(302)
    const state = new URL(loginRes.headers.get('location')).searchParams.get(
      'state',
    )
    const callbackRes = await request(
      '/api/auth/google/callback?code=abc&state=' + state,
      env,
      { headers: { cookie: extractCookieHeader(loginRes) } },
    )
    expect(callbackRes.status).toBe(302)
    expect(callbackRes.headers.get('location')).toBe('/account')
    const sessionCookie = callbackRes.headers
      .get('set-cookie')
      .match(/mp=[a-f0-9-]+/)[0]

    // Open redirect attempt falls back to /account
    const evilLogin = await request(
      '/api/auth/google?next=%2F%2Fevil.example',
      env,
    )
    const evilState = new URL(
      evilLogin.headers.get('location'),
    ).searchParams.get('state')
    const evilCb = await request(
      '/api/auth/google/callback?code=abc&state=' + evilState,
      env,
      { headers: { cookie: extractCookieHeader(evilLogin) } },
    )
    expect(evilCb.headers.get('location')).toBe('/account')

    // Signed-in /api/auth/status includes account profile
    const authStatusRes = await request('/api/auth/status', env, {
      headers: { cookie: sessionCookie },
    })
    expect(authStatusRes.status).toBe(200)
    const authStatus = await authStatusRes.json()
    expect(authStatus.authenticated).toBe(true)
    expect(authStatus.account.email).toBe('alex@gmail.com')
    expect(authStatus.account.display_name).toBe('Alex Rivera')
    expect(authStatus.account.avatar_url).toBe(
      'https://lh3.googleusercontent.com/a/avatar',
    )
    expect(authStatus.account.pro).toBe(false)

    // 3. PATCH /api/account/profile updates display_name & company_name
    const patchRes = await request('/api/account/profile', env, {
      method: 'PATCH',
      headers: {
        cookie: sessionCookie,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        display_name: 'Alex R.',
        company_name: 'Northstar Studio',
      }),
    })
    expect(patchRes.status).toBe(200)
    const patchJson = await patchRes.json()
    expect(patchJson.ok).toBe(true)
    expect(patchJson.profile.display_name).toBe('Alex R.')
    expect(patchJson.profile.company_name).toBe('Northstar Studio')

    // 4. Sandbox activate & refund update accounts.pro + billing_orders and attach strict CSP
    const activateRes = await request('/api/billing/sandbox-activate', env, {
      method: 'POST',
      headers: {
        cookie: sessionCookie,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ plan: 'pro_monthly' }),
    })
    expect(activateRes.status).toBe(200)
    const csp = activateRes.headers.get('content-security-policy') || ''
    expect(csp).toContain("script-src 'self' https://cdn.paddle.com")
    expect(csp.match(/script-src[^;]+/)?.[0] || '').not.toContain(
      'unsafe-inline',
    )
    expect((await activateRes.json()).pro).toBe(true)

    const meAfterActivate = await (
      await request('/api/account/me', env, {
        headers: { cookie: sessionCookie },
      })
    ).json()
    expect(meAfterActivate.pro).toBe(true)
    expect(meAfterActivate.profile.company_name).toBe('Northstar Studio')
    expect(meAfterActivate.orders).toHaveLength(1)
    expect(meAfterActivate.orders[0].status).toBe('paid')

    const refundRes = await request('/api/billing/sandbox-refund', env, {
      method: 'POST',
      headers: { cookie: sessionCookie },
    })
    expect(refundRes.status).toBe(200)
    expect((await refundRes.json()).pro).toBe(false)

    const meAfterRefund = await (
      await request('/api/account/me', env, {
        headers: { cookie: sessionCookie },
      })
    ).json()
    expect(meAfterRefund.pro).toBe(false)
    expect(meAfterRefund.orders).toHaveLength(2)

    // 5. Production blocks sandbox endpoints with HTTP 403 and supports live Paddle checkout
    const prodEnv = { ...env, ENVIRONMENT: 'production' }
    expect(
      (
        await request('/api/billing/sandbox-activate', prodEnv, {
          method: 'POST',
          headers: { cookie: sessionCookie },
        })
      ).status,
    ).toBe(403)
    expect(
      (
        await request('/api/billing/sandbox-refund', prodEnv, {
          method: 'POST',
          headers: { cookie: sessionCookie },
        })
      ).status,
    ).toBe(403)

    // Production rejects PADDLE_ENV=sandbox with 503
    expect(
      (
        await request(
          '/api/billing/checkout',
          {
            ...prodEnv,
            PADDLE_ENV: 'sandbox',
            PADDLE_WEBHOOK_SECRET: 'live_whsec',
            PADDLE_API_KEY: 'live_key',
            PADDLE_PRICE_ID: 'pri_live',
            PADDLE_CLIENT_TOKEN: 'live_token',
          },
          { method: 'POST', headers: { origin, cookie: sessionCookie } },
        )
      ).status,
    ).toBe(503)

    // Production with PADDLE_ENV=production calls live Paddle API and renders cdn.paddle.com
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url) => {
        if (url === 'https://api.paddle.com/transactions') {
          return Response.json({ data: { id: 'txn_live123' } })
        }
        throw Error('Unexpected network call: ' + url)
      }),
    )
    const liveEnv = {
      ...prodEnv,
      PADDLE_ENV: 'production',
      PADDLE_WEBHOOK_SECRET: 'live_whsec',
      PADDLE_API_KEY: 'live_key',
      PADDLE_PRICE_ID: 'pri_live',
      PADDLE_CLIENT_TOKEN: 'live_token',
    }
    const liveCheckout = await request('/api/billing/checkout', liveEnv, {
      method: 'POST',
      headers: { origin, cookie: sessionCookie },
    })
    expect(liveCheckout.status).toBe(200)
    expect((await liveCheckout.json()).url).toBe(
      origin + '/api/billing/pay?_ptxn=txn_live123',
    )
    const livePay = await request('/api/billing/pay?_ptxn=txn_live123', liveEnv, {
      headers: { cookie: sessionCookie },
    })
    expect(livePay.status).toBe(200)
    const livePayHtml = await livePay.text()
    expect(livePayHtml).toContain('https://cdn.paddle.com/paddle/v2/paddle.js')
    expect(livePayHtml).toContain('data-paddle-env="production"')
    expect(livePayHtml).toContain('src="/js/paddle-pay.js"')

    // 6. Logout clears session
    const logoutRes = await request('/api/auth/logout', env, {
      method: 'POST',
      headers: { cookie: sessionCookie },
    })
    expect(logoutRes.status).toBe(200)
    const postLogoutStatus = await (
      await request('/api/auth/status', env, {
        headers: { cookie: sessionCookie },
      })
    ).json()
    expect(postLogoutStatus.authenticated).toBe(false)
  } finally {
    db.close()
  }
})

it('handles subscription.created, subscription.trialing, and subscription.canceled webhooks and exposes active_plan', async () => {
  const { db, DB } = createTestDb()
  try {
    const env = {
      DB,
      ENVIRONMENT: 'sandbox',
      PADDLE_ENV: 'sandbox',
      PADDLE_API_KEY: 'fixture',
      PADDLE_CLIENT_TOKEN: 'test_fixture',
      PADDLE_MONTHLY_PRICE_ID: 'pri_monthly_fixture',
      PADDLE_LIFETIME_PRICE_ID: 'pri_lifetime_fixture',
      PADDLE_WEBHOOK_SECRET: 'fixture_sub_secret',
    }
    const accountId = 'acct_sub_lifecycle'
    const sessionToken = 'sess-sub-lifecycle'
    const sessionHash = createHash('sha256').update(sessionToken).digest('hex')
    db.prepare('INSERT INTO accounts(id, pro) VALUES(?, 0)').run(accountId)
    db.prepare('INSERT INTO sessions(id, account, expires) VALUES(?, ?, ?)').run(
      sessionHash,
      accountId,
      Date.now() + 3_600_000,
    )
    const cookie = 'mp=' + sessionToken

    let seq = 0
    const baseMs = Date.parse('2026-12-21T10:00:00.000Z')
    const sendWebhook = async (event_id, event_type, data) => {
      seq += 1
      const ts = Math.floor(Date.now() / 1000)
      const body = JSON.stringify({
        event_id,
        event_type,
        occurred_at: new Date(baseMs + seq * 1000).toISOString(),
        data,
      })
      const mac = createHmac('sha256', env.PADDLE_WEBHOOK_SECRET)
        .update(ts + ':' + body)
        .digest('hex')
      return request('/api/billing/webhook', env, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Paddle-Signature': 'ts=' + ts + ';h1=' + mac,
        },
        body,
      })
    }

    const getPro = () =>
      db.prepare('SELECT pro FROM accounts WHERE id=?').get(accountId).pro

    // 1. subscription.created grants Pro and reports active_plan = 'pro_monthly'
    const createdRes = await sendWebhook('evt_sub_1', 'subscription.created', {
      id: 'sub_test_1',
      status: 'active',
      customer_id: 'ctm_test_1',
      custom_data: { user_id: accountId },
      items: [{ price: { id: 'pri_monthly_fixture' } }],
    })
    expect(createdRes.status).toBe(200)
    expect(getPro()).toBe(1)
    const statusAfterCreate = await (
      await request('/api/auth/status', env, { headers: { cookie } })
    ).json()
    expect(statusAfterCreate.active_plan).toBe('pro_monthly')
    expect(statusAfterCreate.account.active_plan).toBe('pro_monthly')

    // 2. subscription.trialing keeps Pro active and records trialing status
    const trialingRes = await sendWebhook('evt_sub_2', 'subscription.trialing', {
      id: 'sub_test_1',
      status: 'trialing',
      customer_id: 'ctm_test_1',
      items: [{ price: { id: 'pri_monthly_fixture' } }],
    })
    expect(trialingRes.status).toBe(200)
    expect(getPro()).toBe(1)
    expect(
      db
        .prepare(
          'SELECT status FROM paddle_subscriptions WHERE subscription_id=?',
        )
        .get('sub_test_1').status,
    ).toBe('trialing')
    const meDuringTrial = await (
      await request('/api/account/me', env, { headers: { cookie } })
    ).json()
    expect(meDuringTrial.active_plan).toBe('pro_monthly')

    // 3. subscription.canceled revokes Pro cleanly and clears active_plan
    const canceledRes = await sendWebhook('evt_sub_3', 'subscription.canceled', {
      id: 'sub_test_1',
      status: 'canceled',
      customer_id: 'ctm_test_1',
    })
    expect(canceledRes.status).toBe(200)
    expect(getPro()).toBe(0)
    expect(
      db
        .prepare(
          'SELECT status FROM paddle_subscriptions WHERE subscription_id=?',
        )
        .get('sub_test_1').status,
    ).toBe('canceled')
    const statusAfterCancel = await (
      await request('/api/auth/status', env, { headers: { cookie } })
    ).json()
    expect(statusAfterCancel.active_plan).toBeNull()
    expect(statusAfterCancel.account.active_plan).toBeNull()
  } finally {
    db.close()
  }
})
