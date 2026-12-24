#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const HOST = 'aisaaskit.app'
const ENDPOINT = 'https://api.indexnow.org/indexnow'
const HEX32_TXT_RE = /^([0-9a-f]{32})\.txt$/

const root = process.cwd()
const publicDir = resolve(root, 'public')
const dryRun = process.argv.includes('--dry-run')

function resolveKey() {
  const files = readdirSync(publicDir).filter((f) => HEX32_TXT_RE.test(f)).sort()
  if (files.length === 0) {
    throw new Error('No 32-char hex IndexNow key file found in public/')
  }
  const keyFile = process.env.INDEXNOW_KEY_FILE ?? files[0]
  const match = keyFile.match(HEX32_TXT_RE)
  if (!match) {
    throw new Error(`Invalid IndexNow key filename: ${keyFile}`)
  }
  const expectedKey = match[1]
  const content = readFileSync(resolve(publicDir, keyFile), 'utf8').trim()
  if (content !== expectedKey) {
    throw new Error(`Key file public/${keyFile} content does not match filename`)
  }
  return { key: expectedKey, keyLocation: `https://${HOST}/${keyFile}` }
}

function readSitemapUrls() {
  const xml = readFileSync(resolve(publicDir, 'sitemap.xml'), 'utf8')
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim()).filter(Boolean)
  if (urls.length === 0) {
    throw new Error('No <loc> entries found in public/sitemap.xml')
  }
  return [...new Set(urls)]
}

const { key, keyLocation } = resolveKey()
const urlList = readSitemapUrls()
const payload = { host: HOST, key, keyLocation, urlList }

if (dryRun) {
  console.log(JSON.stringify({ dryRun: true, endpoint: ENDPOINT, payload }, null, 2))
  process.exit(0)
}

const res = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
})
const bodyText = await res.text()
const summary = {
  endpoint: ENDPOINT,
  status: res.status,
  ok: res.status === 200 || res.status === 202,
  keyLocation,
  submittedCount: urlList.length,
  responseBody: bodyText.slice(0, 300),
}
console.log(JSON.stringify(summary, null, 2))
if (!summary.ok) {
  process.exit(1)
}
