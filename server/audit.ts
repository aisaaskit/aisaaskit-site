import { extractJsonLdBlocks } from '@aisaaskit/kit/seo'
import { version } from '../web/src/data/landing.js'

export type AuditGrade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F'
export type AuditSeverity = 'critical' | 'important' | 'recommended'
export type AuditCategory =
  | 'Edge & Security'
  | 'SSR & First Paint'
  | 'GEO & Schema'
  | 'AI Discovery'

export interface AuditCheckResult {
  id:
    | 'https_hsts'
    | 'title_length'
    | 'meta_description'
    | 'canonical_tag'
    | 'single_h1'
    | 'ssr_word_count'
    | 'answer_capsule'
    | 'jsonld_schema'
    | 'faq_parity'
    | 'max_image_preview'
    | 'og_social_card'
    | 'ai_crawlers_allowed'
    | 'llms_txt'
    | 'xml_sitemap'
    | 'zero_template_leak'
  category: AuditCategory
  label: string
  passed: boolean
  severity: AuditSeverity
  weight: number
  detail: string
  fixHint: string
  kitFix: string
}

export interface AuditReport {
  ok: true
  targetUrl: string
  requestedUrl: string
  redirectCount: number
  fetchedAt: string
  durationMs: number
  score: number
  grade: AuditGrade
  passedCount: number
  failedCount: number
  totalChecks: number
  checks: AuditCheckResult[]
  summary: string
  badgeUrl: string
  badgeMarkdown: string
  cliCommand: string
}

export class AuditInputError extends Error {
  readonly code: string
  readonly status: 400 | 422 | 429 | 502

  constructor(code: string, message: string, status: 400 | 422 | 429 | 502 = 400) {
    super(message)
    this.name = 'AuditInputError'
    this.code = code
    this.status = status
  }
}

export const VALID_AUDIT_GRADES: readonly AuditGrade[] = [
  'A+',
  'A',
  'B',
  'C',
  'D',
  'F',
] as const

const MAX_REDIRECT_HOPS = 3
const TOTAL_TIMEOUT_MS = 7000
const MAX_BODY_BYTES = 512 * 1024
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_REQUESTS = 20
const RATE_LIMIT_MAX_BUCKETS = 1024

interface RateBucket {
  count: number
  resetAt: number
}

const ipBuckets = new Map<string, RateBucket>()

export function resetAuditRateLimiter(): void {
  ipBuckets.clear()
}

export function checkAuditRateLimit(
  clientIp: string,
  nowMs = Date.now(),
): { allowed: boolean; retryAfterSec: number } {
  if (ipBuckets.size > RATE_LIMIT_MAX_BUCKETS) {
    for (const [k, b] of ipBuckets) {
      if (b.resetAt <= nowMs) ipBuckets.delete(k)
    }
    if (ipBuckets.size > RATE_LIMIT_MAX_BUCKETS) {
      const firstKey = ipBuckets.keys().next().value
      if (firstKey !== undefined) ipBuckets.delete(firstKey)
    }
  }

  const key = clientIp.trim() || 'anon'
  const existing = ipBuckets.get(key)
  if (!existing || existing.resetAt <= nowMs) {
    ipBuckets.set(key, { count: 1, resetAt: nowMs + RATE_LIMIT_WINDOW_MS })
    return { allowed: true, retryAfterSec: 0 }
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - nowMs) / 1000)),
    }
  }
  existing.count += 1
  return { allowed: true, retryAfterSec: 0 }
}

export function scoreToGrade(score: number): AuditGrade {
  if (score >= 95) return 'A+'
  if (score >= 85) return 'A'
  if (score >= 75) return 'B'
  if (score >= 60) return 'C'
  if (score >= 45) return 'D'
  return 'F'
}

function isBlockedIpv4Uint32(ip32: number): string | null {
  const u = ip32 >>> 0
  if ((u & 0xff000000) >>> 0 === 0x00000000) return '0.0.0.0/8 (this-network)'
  if ((u & 0xff000000) >>> 0 === 0x0a000000) return '10.0.0.0/8 (RFC1918 private)'
  if ((u & 0xffc00000) >>> 0 === 0x64400000) return '100.64.0.0/10 (CGNAT)'
  if ((u & 0xff000000) >>> 0 === 0x7f000000) return '127.0.0.0/8 (loopback)'
  if ((u & 0xffff0000) >>> 0 === 0xa9fe0000) return '169.254.0.0/16 (link-local / cloud metadata)'
  if ((u & 0xfff00000) >>> 0 === 0xac100000) return '172.16.0.0/12 (RFC1918 private)'
  if ((u & 0xffffff00) >>> 0 === 0xc0000000) return '192.0.0.0/24 (IETF reserved)'
  if ((u & 0xffff0000) >>> 0 === 0xc0a80000) return '192.168.0.0/16 (RFC1918 private)'
  if ((u & 0xfffe0000) >>> 0 === 0xc6120000) return '198.18.0.0/15 (benchmark)'
  if ((u & 0xe0000000) >>> 0 === 0xe0000000) return '224.0.0.0/4 (multicast)'
  if ((u & 0xf0000000) >>> 0 === 0xf0000000) return '240.0.0.0/4 (reserved)'
  return null
}

function parseIpv4Dotted(host: string): number | null {
  const parts = host.split('.')
  if (parts.length !== 4) return null
  let acc = 0
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    if (part.length > 1 && part.startsWith('0')) return null
    const octet = Number(part)
    if (octet < 0 || octet > 255) return null
    acc = ((acc << 8) | octet) >>> 0
  }
  return acc >>> 0
}

function parseIpv6Words(rawHost: string): number[] | null {
  const stripped = rawHost.replace(/^\[|\]$/g, '').split('%')[0] ?? ''
  if (!stripped.includes(':')) return null

  // Handle trailing dotted IPv4 inside IPv6 (e.g. ::ffff:127.0.0.1)
  let working = stripped
  const lastColon = working.lastIndexOf(':')
  if (lastColon >= 0 && working.slice(lastColon + 1).includes('.')) {
    const v4 = parseIpv4Dotted(working.slice(lastColon + 1))
    if (v4 === null) return null
    const hi = ((v4 >>> 16) & 0xffff).toString(16)
    const lo = (v4 & 0xffff).toString(16)
    working = `${working.slice(0, lastColon)}:${hi}:${lo}`
  }

  const dblParts = working.split('::')
  if (dblParts.length > 2) return null

  const parseSide = (side: string): number[] | null => {
    if (!side) return []
    const chunks = side.split(':')
    const nums: number[] = []
    for (const chunk of chunks) {
      if (!/^[0-9a-fA-F]{1,4}$/.test(chunk)) return null
      nums.push(Number.parseInt(chunk, 16))
    }
    return nums
  }

  if (dblParts.length === 2) {
    const left = parseSide(dblParts[0] ?? '')
    const right = parseSide(dblParts[1] ?? '')
    if (!left || !right || left.length + right.length >= 8) return null
    const fill = new Array<number>(8 - left.length - right.length).fill(0)
    return [...left, ...fill, ...right]
  }

  const full = parseSide(working)
  return full && full.length === 8 ? full : null
}

function isBlockedIpv6Words(words: readonly number[]): string | null {
  const w0 = words[0] ?? 0
  const w1 = words[1] ?? 0
  const w2 = words[2] ?? 0
  const w3 = words[3] ?? 0
  const w4 = words[4] ?? 0
  const w5 = words[5] ?? 0
  const w6 = words[6] ?? 0
  const w7 = words[7] ?? 0

  const allZeroPrefix6 =
    w0 === 0 && w1 === 0 && w2 === 0 && w3 === 0 && w4 === 0 && w5 === 0
  if (allZeroPrefix6 && w6 === 0 && w7 === 0) return '::/128 (unspecified)'
  if (allZeroPrefix6 && w6 === 0 && w7 === 1) return '::1/128 (IPv6 loopback)'

  // IPv4-compatible ::/96
  if (allZeroPrefix6) {
    const ip32 = (((w6 & 0xffff) << 16) | (w7 & 0xffff)) >>> 0
    const v4Reason = isBlockedIpv4Uint32(ip32)
    return v4Reason ? `IPv4-compatible IPv6 (${v4Reason})` : '::/96 (IPv4-compatible)'
  }

  // IPv4-mapped ::ffff:0:0/96
  if (w0 === 0 && w1 === 0 && w2 === 0 && w3 === 0 && w4 === 0 && w5 === 0xffff) {
    const ip32 = (((w6 & 0xffff) << 16) | (w7 & 0xffff)) >>> 0
    const v4Reason = isBlockedIpv4Uint32(ip32)
    if (v4Reason) return `IPv4-mapped IPv6 (${v4Reason})`
    return null
  }

  // IPv4-translated ::ffff:0:0:0/96
  if (w0 === 0 && w1 === 0 && w2 === 0 && w3 === 0 && w4 === 0xffff && w5 === 0) {
    const ip32 = (((w6 & 0xffff) << 16) | (w7 & 0xffff)) >>> 0
    const v4Reason = isBlockedIpv4Uint32(ip32)
    return v4Reason ? `IPv4-translated IPv6 (${v4Reason})` : '::ffff:0:0:0/96'
  }

  // NAT64 64:ff9b::/96 and 64:ff9b:1::/48
  if (
    w0 === 0x0064 &&
    w1 === 0xff9b &&
    ((w2 === 0 && w3 === 0 && w4 === 0 && w5 === 0) || w2 === 0x0001)
  ) {
    return '64:ff9b:: (NAT64)'
  }

  // 6to4 2002::/16
  if (w0 === 0x2002) return '2002::/16 (6to4)'

  // Teredo 2001:0000::/32
  if (w0 === 0x2001 && w1 === 0x0000) return '2001::/32 (Teredo)'

  // Documentation 2001:db8::/32
  if (w0 === 0x2001 && w1 === 0x0db8) return '2001:db8::/32 (documentation)'

  // ULA fc00::/7
  if ((w0 & 0xfe00) === 0xfc00) return 'fc00::/7 (IPv6 ULA)'

  // Link-local fe80::/10 & deprecated site-local fec0::/10
  if ((w0 & 0xffc0) === 0xfe80) return 'fe80::/10 (IPv6 link-local)'
  if ((w0 & 0xffc0) === 0xfec0) return 'fec0::/10 (IPv6 site-local)'

  // Multicast ff00::/8
  if ((w0 & 0xff00) === 0xff00) return 'ff00::/8 (IPv6 multicast)'

  return null
}

const BLOCKED_HOST_EXACT = new Set([
  'localhost',
  'localhost.localdomain',
  'ip6-localhost',
  'ip6-loopback',
  'broadcasthost',
  'metadata',
  'metadata.google.internal',
  'instance-data',
  'kubernetes',
  'kubernetes.default',
  'kubernetes.default.svc',
])

const BLOCKED_HOST_SUFFIXES = [
  '.localhost',
  '.local',
  '.localdomain',
  '.internal',
  '.intranet',
  '.corp',
  '.home',
  '.lan',
  '.arpa',
  '.onion',
]

export function normalizeAndValidateAuditUrl(rawInput: string): URL {
  const trimmed = (rawInput ?? '').trim()
  if (!trimmed || trimmed.length > 2048) {
    throw new AuditInputError(
      'INVALID_URL',
      'Provide a valid public http:// or https:// URL (up to 2048 characters).',
      400,
    )
  }

  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
    ? trimmed
    : /^\/\/+/.test(trimmed)
      ? ''
      : `https://${trimmed}`

  if (!withScheme) {
    throw new AuditInputError(
      'INVALID_URL',
      'Protocol-relative URLs are not supported. Enter a domain or https:// URL.',
      400,
    )
  }

  let parsed: URL
  try {
    parsed = new URL(withScheme)
  } catch {
    throw new AuditInputError('INVALID_URL', 'Malformed URL syntax.', 400)
  }

  assertPublicTargetUrl(parsed)
  return parsed
}

export function assertPublicTargetUrl(url: URL): void {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new AuditInputError(
      'SSRF_BLOCKED',
      `Unsupported URL scheme "${url.protocol}". Only public HTTP and HTTPS targets are allowed.`,
      400,
    )
  }

  if (url.username !== '' || url.password !== '') {
    throw new AuditInputError(
      'SSRF_BLOCKED',
      'Credentials in target URLs are forbidden.',
      400,
    )
  }

  if (url.port !== '' && url.port !== '80' && url.port !== '443') {
    throw new AuditInputError(
      'SSRF_BLOCKED',
      `Non-standard port ":${url.port}" is blocked. Only ports 80 and 443 are permitted.`,
      400,
    )
  }

  const rawHostname = url.hostname.toLowerCase().replace(/\.+$/, '')
  if (!rawHostname) {
    throw new AuditInputError('INVALID_URL', 'Target URL has an empty hostname.', 400)
  }

  if (rawHostname.includes('%')) {
    throw new AuditInputError(
      'SSRF_BLOCKED',
      'IPv6 zone identifiers and percent-encoded hostnames are forbidden.',
      400,
    )
  }

  // IPv6 literal check
  if (rawHostname.startsWith('[') || rawHostname.includes(':')) {
    const words = parseIpv6Words(rawHostname)
    if (!words) {
      throw new AuditInputError('SSRF_BLOCKED', 'Invalid IPv6 host literal.', 400)
    }
    const v6Block = isBlockedIpv6Words(words)
    if (v6Block) {
      throw new AuditInputError(
        'SSRF_BLOCKED',
        `Target IPv6 address is restricted: ${v6Block}.`,
        400,
      )
    }
    return
  }

  if (BLOCKED_HOST_EXACT.has(rawHostname)) {
    throw new AuditInputError(
      'SSRF_BLOCKED',
      `Target host "${rawHostname}" is restricted.`,
      400,
    )
  }

  for (const suffix of BLOCKED_HOST_SUFFIXES) {
    if (rawHostname.endsWith(suffix)) {
      throw new AuditInputError(
        'SSRF_BLOCKED',
        `Internal or reserved domain suffix "${suffix}" is restricted.`,
        400,
      )
    }
  }

  // IPv4 literal check (WHATWG URL normalizes decimal/octal/hex IPv4 hosts into dotted decimal)
  const v4 = parseIpv4Dotted(rawHostname)
  if (v4 !== null) {
    const v4Block = isBlockedIpv4Uint32(v4)
    if (v4Block) {
      throw new AuditInputError(
        'SSRF_BLOCKED',
        `Target IPv4 address is restricted: ${v4Block}.`,
        400,
      )
    }
    return
  }

  // Reject numeric/ambiguous non-DNS hosts or single-label intranet hostnames
  if (/^[0-9xXa-fA-F.]+$/.test(rawHostname) || !rawHostname.includes('.')) {
    throw new AuditInputError(
      'SSRF_BLOCKED',
      `Target host "${rawHostname}" must be a public domain name.`,
      400,
    )
  }

  const tld = rawHostname.split('.').pop() ?? ''
  if (!/^[a-z]{2,63}$|^xn--[a-z0-9-]{2,59}$/.test(tld)) {
    throw new AuditInputError(
      'INVALID_URL',
      `Target host "${rawHostname}" does not have a valid public TLD.`,
      400,
    )
  }
}

interface SafeFetchResult {
  finalUrl: URL
  redirectCount: number
  status: number
  headers: Headers
  body: string
  truncated: boolean
}

async function readBoundedText(
  response: Response,
  maxBytes: number,
): Promise<{ text: string; truncated: boolean }> {
  if (!response.body) {
    const fallback = await response.text()
    if (fallback.length > maxBytes) {
      return { text: fallback.slice(0, maxBytes), truncated: true }
    }
    return { text: fallback, truncated: false }
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  let truncated = false

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value || value.byteLength === 0) continue
      const remaining = maxBytes - total
      if (value.byteLength > remaining) {
        if (remaining > 0) {
          chunks.push(value.subarray(0, remaining))
          total += remaining
        }
        truncated = true
        await reader.cancel().catch(() => undefined)
        break
      }
      chunks.push(value)
      total += value.byteLength
    }
  } finally {
    reader.releaseLock()
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return {
    text: new TextDecoder('utf-8', { fatal: false }).decode(merged),
    truncated,
  }
}

async function safeFetchWithRedirects(
  initialUrl: URL,
  options: {
    fetcher: typeof fetch
    signal: AbortSignal
    accept: string
    maxHops?: number
    maxBytes?: number
  },
): Promise<SafeFetchResult> {
  const maxHops = options.maxHops ?? MAX_REDIRECT_HOPS
  const maxBytes = options.maxBytes ?? MAX_BODY_BYTES
  let currentUrl = new URL(initialUrl.toString())
  assertPublicTargetUrl(currentUrl)

  for (let hop = 0; hop <= maxHops; hop++) {
    const response = await options.fetcher(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: options.signal,
      headers: {
        Accept: options.accept,
        'User-Agent': `AISaaS-Kit-GEO-Auditor/${version} (+https://aisaaskit.app/audit)`,
      },
    })

    if (
      response.status === 301 ||
      response.status === 302 ||
      response.status === 303 ||
      response.status === 307 ||
      response.status === 308
    ) {
      await response.body?.cancel().catch(() => undefined)
      if (hop >= maxHops) {
        throw new AuditInputError(
          'TOO_MANY_REDIRECTS',
          `Target exceeded maximum redirect depth (${maxHops} hops).`,
          422,
        )
      }
      const location = response.headers.get('Location')
      if (!location) {
        throw new AuditInputError(
          'INVALID_REDIRECT',
          `Redirect HTTP ${response.status} missing Location header.`,
          422,
        )
      }
      let nextUrl: URL
      try {
        nextUrl = new URL(location, currentUrl)
      } catch {
        throw new AuditInputError(
          'INVALID_REDIRECT',
          'Redirect Location header is malformed.',
          422,
        )
      }
      // Enforce full SSRF validation BEFORE following every redirect hop
      assertPublicTargetUrl(nextUrl)
      currentUrl = nextUrl
      continue
    }

    const { text, truncated } = await readBoundedText(response, maxBytes)
    return {
      finalUrl: currentUrl,
      redirectCount: hop,
      status: response.status,
      headers: response.headers,
      body: text,
      truncated,
    }
  }

  throw new AuditInputError(
    'TOO_MANY_REDIRECTS',
    `Target exceeded maximum redirect depth (${maxHops} hops).`,
    422,
  )
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number(dec)
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff
        ? String.fromCodePoint(code)
        : ''
    })
}

function collapseText(rawHtmlFragment: string): string {
  return decodeHtmlEntities(rawHtmlFragment.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function extractAttributes(tagHtml: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g
  let m: RegExpExecArray | null
  while ((m = re.exec(tagHtml)) !== null) {
    const key = (m[1] ?? '').toLowerCase()
    const val = m[2] ?? m[3] ?? m[4] ?? ''
    attrs[key] = decodeHtmlEntities(val).trim()
  }
  return attrs
}

function findMetaContent(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string,
): string | null {
  const target = attrValue.toLowerCase()
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = extractAttributes(m[0])
    if ((attrs[attrName] ?? '').toLowerCase() === target && attrs.content !== undefined) {
      return attrs.content
    }
  }
  return null
}

function findCanonicalHref(html: string): string | null {
  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const attrs = extractAttributes(m[0])
    const relTokens = (attrs.rel ?? '').toLowerCase().split(/\s+/)
    if (relTokens.includes('canonical') && attrs.href) {
      return attrs.href
    }
  }
  return null
}

function stripNonVisibleHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
}

function parseRobotsAiCrawlerBlocks(robotsTxt: string): string[] {
  const TargetBots = [
    'GPTBot',
    'OAI-SearchBot',
    'ClaudeBot',
    'PerplexityBot',
  ] as const

  const sections = new Map<string, { allowRoot: boolean; disallowRoot: boolean }>()
  let currentAgents: string[] = []
  let hadDirectiveInGroup = false

  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const clean = rawLine.replace(/#.*$/, '').trim()
    if (!clean) {
      currentAgents = []
      hadDirectiveInGroup = false
      continue
    }
    const colon = clean.indexOf(':')
    if (colon <= 0) continue
    const field = clean.slice(0, colon).trim().toLowerCase()
    const val = clean.slice(colon + 1).trim()

    if (field === 'user-agent') {
      if (hadDirectiveInGroup) {
        currentAgents = []
        hadDirectiveInGroup = false
      }
      const ua = val.toLowerCase()
      currentAgents.push(ua)
      if (!sections.has(ua)) {
        sections.set(ua, { allowRoot: false, disallowRoot: false })
      }
    } else if (field === 'disallow' || field === 'allow') {
      hadDirectiveInGroup = true
      for (const ua of currentAgents) {
        const entry = sections.get(ua) ?? { allowRoot: false, disallowRoot: false }
        if (field === 'disallow' && val === '/') entry.disallowRoot = true
        if (field === 'allow' && (val === '/' || val === '')) entry.allowRoot = true
        sections.set(ua, entry)
      }
    }
  }

  const wildcard = sections.get('*')
  const blocked: string[] = []

  for (const bot of TargetBots) {
    const specific = sections.get(bot.toLowerCase())
    if (specific) {
      if (specific.disallowRoot && !specific.allowRoot) blocked.push(bot)
    } else if (wildcard && wildcard.disallowRoot && !wildcard.allowRoot) {
      blocked.push(bot)
    }
  }
  return blocked
}

function collectJsonLdTypes(blocks: readonly Record<string, unknown>[]): {
  types: string[]
  faqEntities: Array<{ name: string; answer: string }>
} {
  const types: string[] = []
  const faqEntities: Array<{ name: string; answer: string }> = []

  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const item of node) visit(item)
      return
    }
    const obj = node as Record<string, unknown>
    const rawType = obj['@type']
    const nodeTypes = Array.isArray(rawType)
      ? rawType.filter((t): t is string => typeof t === 'string')
      : typeof rawType === 'string'
        ? [rawType]
        : []
    types.push(...nodeTypes)

    if (nodeTypes.some((t) => t.toLowerCase() === 'faqpage')) {
      const main = obj.mainEntity
      if (Array.isArray(main)) {
        for (const q of main) {
          if (q && typeof q === 'object') {
            const qObj = q as Record<string, unknown>
            const name = typeof qObj.name === 'string' ? qObj.name.trim() : ''
            const ansObj = qObj.acceptedAnswer as Record<string, unknown> | undefined
            const answer =
              ansObj && typeof ansObj.text === 'string' ? ansObj.text.trim() : ''
            if (name) faqEntities.push({ name, answer })
          }
        }
      }
    }

    if (Array.isArray(obj['@graph'])) {
      visit(obj['@graph'])
    }
  }

  for (const b of blocks) visit(b)
  return { types, faqEntities }
}

export function evaluateAuditChecks(input: {
  finalUrl: URL
  pageStatus: number
  pageHeaders: Headers
  html: string
  robotsRes: SafeFetchResult | null
  llmsRes: SafeFetchResult | null
  sitemapRes: SafeFetchResult | null
}): AuditCheckResult[] {
  const { finalUrl, pageHeaders, html, robotsRes, llmsRes, sitemapRes } = input
  const cleanedVisibleHtml = stripNonVisibleHtml(html)
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(cleanedVisibleHtml)
  const bodyHtml = bodyMatch ? bodyMatch[1] : cleanedVisibleHtml

  // 1. https_hsts
  const isHttps = finalUrl.protocol === 'https:'
  const hsts = pageHeaders.get('Strict-Transport-Security') ?? ''
  const maxAgeMatch = /max-age=(\d+)/i.exec(hsts)
  const hstsMaxAge = maxAgeMatch ? Number(maxAgeMatch[1]) : 0
  const httpsHstsPassed = isHttps && hsts.trim().length > 0 && hstsMaxAge >= 86400

  // 2. title_length
  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html)
  const titleText = titleMatch ? collapseText(titleMatch[1]) : ''
  const titleLen = titleText.length
  const titlePassed = titleLen >= 15 && titleLen <= 65

  // 3. meta_description
  const descText =
    findMetaContent(html, 'name', 'description') ??
    findMetaContent(html, 'property', 'description') ??
    ''
  const descLen = descText.length
  const descPassed = descLen >= 50 && descLen <= 165

  // 4. canonical_tag
  const canonicalRaw = findCanonicalHref(html)
  let canonicalValid = false
  let canonicalResolved = ''
  if (canonicalRaw) {
    try {
      const cu = new URL(canonicalRaw, finalUrl)
      canonicalValid = cu.protocol === 'https:' || cu.protocol === 'http:'
      canonicalResolved = cu.toString()
    } catch {
      canonicalValid = false
    }
  }

  // 5. single_h1
  const h1Matches = [...cleanedVisibleHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
  const h1Texts = h1Matches.map((m) => collapseText(m[1])).filter(Boolean)
  const singleH1Passed = h1Matches.length === 1 && h1Texts.length === 1

  // 6. ssr_word_count
  const plainBody = collapseText(bodyHtml)
  const words = plainBody ? plainBody.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)) : []
  const wordCount = words.length
  const isEmptySpaShell =
    wordCount < 60 &&
    /<div\s+id=["'](?:root|app|__next)["'][^>]*>\s*<\/div>/i.test(html)
  const ssrWordsPassed = wordCount >= 60

  // 7. answer_capsule
  const hasExplicitCapsule =
    /data-geo-block=["']answer-card["']/i.test(html) ||
    /\bclass=["'][^"']*\b(?:answer-capsule|answer-card|tldr|summary-card)\b/i.test(html) ||
    /\b(?:short answer|tl;dr|key takeaway)\s*:/i.test(plainBody)
  const leadContainerMatch = /<(?:article|main)\b[^>]*>([\s\S]*?)<\/(?:article|main)>/i.exec(
    cleanedVisibleHtml,
  )
  const leadScope = leadContainerMatch ? leadContainerMatch[1] : bodyHtml
  const leadParagraphs = [...leadScope.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => collapseText(m[1]))
    .filter((p) => p.length >= 60 && p.length <= 520)
  const answerCapsulePassed = hasExplicitCapsule || leadParagraphs.length > 0

  // 8. jsonld_schema
  const rawJsonLdScripts = [
    ...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ]
  const parsedJsonLd = extractJsonLdBlocks(html)
  const { types: jsonLdTypes, faqEntities } = collectJsonLdTypes(parsedJsonLd)
  const hasMalformedJsonLd = rawJsonLdScripts.length > parsedJsonLd.length
  const jsonLdPassed =
    parsedJsonLd.length > 0 && jsonLdTypes.length > 0 && !hasMalformedJsonLd

  // 9. faq_parity
  const faqSectionMatch =
    /<section\b[^>]*(?:data-geo-block=["']faq-accordion["']|id=["'][^"']*faq[^"']*["'])[^>]*>([\s\S]*?)<\/section>/i.exec(
      cleanedVisibleHtml,
    )
  const faqHtmlScope = faqSectionMatch ? faqSectionMatch[1] : cleanedVisibleHtml
  const detailsMatches = [
    ...(faqSectionMatch
      ? faqHtmlScope.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)
      : []),
  ]
  const fallbackFaqDetails =
    detailsMatches.length > 0
      ? detailsMatches
      : [...cleanedVisibleHtml.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)].filter(
          (m) => {
            const sum = /<summary\b[^>]*>([\s\S]*?)<\/summary>/i.exec(m[1])
            const q = sum ? collapseText(sum[1]) : ''
            return q.endsWith('?')
          },
        )
  const visibleFaqQuestions = fallbackFaqDetails
    .map((m) => {
      const sum = /<summary\b[^>]*>([\s\S]*?)<\/summary>/i.exec(m[1])
      return sum ? collapseText(sum[1]) : ''
    })
    .filter(Boolean)

  let faqParityPassed = true
  let faqParityDetail = ''
  if (visibleFaqQuestions.length > 0) {
    const countMatches = faqEntities.length === visibleFaqQuestions.length
    const questionsMatch =
      countMatches &&
      visibleFaqQuestions.every(
        (q, idx) => faqEntities[idx]?.name === q,
      )
    faqParityPassed = questionsMatch
    faqParityDetail = questionsMatch
      ? `Exact parity: ${visibleFaqQuestions.length} visible <details> FAQ item(s) match FAQPage JSON-LD.`
      : `Mismatch: ${visibleFaqQuestions.length} visible <details> FAQ(s) vs ${faqEntities.length} FAQPage JSON-LD item(s).`
  } else if (faqEntities.length > 0) {
    faqParityPassed = false
    faqParityDetail = `Found ${faqEntities.length} FAQPage JSON-LD item(s) without matching visible <details> markup.`
  } else {
    faqParityPassed = true
    faqParityDetail =
      'No visible <details> FAQ blocks detected (zero JSON-LD mismatch). Add FaqAccordion + buildFaqPageJsonLd for Q&A citations.'
  }

  // 10. max_image_preview
  const robotsMeta = (
    findMetaContent(html, 'name', 'robots') ??
    findMetaContent(html, 'name', 'googlebot') ??
    ''
  ).toLowerCase()
  const xRobotsHeader = (pageHeaders.get('X-Robots-Tag') ?? '').toLowerCase()
  const combinedRobots = `${robotsMeta}, ${xRobotsHeader}`
  const hasNoindex = /\b(?:noindex|none|noimageindex)\b/.test(combinedRobots)
  const hasRestrictedPreview = /max-image-preview\s*:\s*(?:none|standard)\b/.test(
    combinedRobots,
  )
  const hasMaxImageLarge = /max-image-preview\s*:\s*large\b/.test(combinedRobots)
  const maxImagePassed = !hasNoindex && !hasRestrictedPreview && (hasMaxImageLarge || !robotsMeta || /\bindex\b/.test(robotsMeta))

  // 11. og_social_card
  const ogImage =
    findMetaContent(html, 'property', 'og:image') ??
    findMetaContent(html, 'name', 'og:image') ??
    ''
  const ogIsSvg = /\.svg(?:$|[?#])/i.test(ogImage)
  const ogIsPlaceholder = /preview-placeholder/i.test(ogImage)
  const ogPassed = ogImage.length > 0 && !ogIsSvg && !ogIsPlaceholder

  // 12. ai_crawlers_allowed
  let aiCrawlersPassed = !/\bnoindex\b/.test(xRobotsHeader)
  let aiCrawlersDetail = ''
  if (robotsRes && robotsRes.status >= 200 && robotsRes.status < 300) {
    const isHtmlFallback = /^\s*<!doctype\s+html|^\s*<html\b/i.test(robotsRes.body)
    if (isHtmlFallback) {
      aiCrawlersPassed = false
      aiCrawlersDetail = '/robots.txt returned an HTML SPA fallback instead of plain-text directives.'
    } else {
      const blockedBots = parseRobotsAiCrawlerBlocks(robotsRes.body)
      aiCrawlersPassed = blockedBots.length === 0 && !/\bnoindex\b/.test(xRobotsHeader)
      aiCrawlersDetail =
        blockedBots.length === 0
          ? 'GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot are permitted in /robots.txt.'
          : `/robots.txt blocks AI answer crawlers: ${blockedBots.join(', ')}.`
    }
  } else {
    aiCrawlersDetail = aiCrawlersPassed
      ? `/robots.txt returned HTTP ${robotsRes?.status ?? 'unreachable'} (AI crawlers not blocked by robots.txt; add explicit Allow rules).`
      : 'X-Robots-Tag blocks indexing.'
  }

  // 13. llms_txt
  const llmsCt = (llmsRes?.headers.get('Content-Type') ?? '').toLowerCase()
  const llmsBody = (llmsRes?.body ?? '').trim()
  const llmsLooksHtml =
    llmsCt.includes('text/html') ||
    /^\s*<!doctype\s+html|^\s*<html\b/i.test(llmsBody)
  const llmsHasMarkdown =
    /^#\s+\S+/m.test(llmsBody) || /\[[^\]]+\]\(https?:\/\//.test(llmsBody)
  const llmsPassed =
    Boolean(llmsRes && llmsRes.status === 200) &&
    !llmsLooksHtml &&
    llmsBody.length >= 40 &&
    llmsHasMarkdown

  // 14. xml_sitemap
  const sitemapBody = (sitemapRes?.body ?? '').trim()
  const sitemapPassed =
    Boolean(sitemapRes && sitemapRes.status === 200) &&
    /<(?:urlset|sitemapindex)\b/i.test(sitemapBody) &&
    /<loc>\s*https?:\/\//i.test(sitemapBody)

  // 15. zero_template_leak
  const htmlWithoutScripts = html.replace(
    /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    ' ',
  )
  const leakPatterns: Array<[string, RegExp]> = [
    ['="undefined"', /=\s*["']undefined["']/i],
    ['>undefined<', />\s*undefined\s*</i],
    ['[object Object]', /\[object Object\]/],
    ['>NaN<', />\s*NaN\s*</],
  ]
  const detectedLeaks = leakPatterns
    .filter(([, re]) => re.test(htmlWithoutScripts))
    .map(([name]) => name)
  const zeroLeakPassed = detectedLeaks.length === 0

  return [
    {
      id: 'https_hsts',
      category: 'Edge & Security',
      label: 'HTTPS + HSTS Transport Security',
      passed: httpsHstsPassed,
      severity: 'important',
      weight: 6,
      detail: httpsHstsPassed
        ? `HTTPS active with Strict-Transport-Security (max-age=${hstsMaxAge}).`
        : !isHttps
          ? `Resolved over insecure ${finalUrl.protocol} without HTTPS redirect.`
          : 'HTTPS active, but Strict-Transport-Security header is missing or max-age < 86400.',
      fixHint:
        'Redirect HTTP to HTTPS with 301 and return Strict-Transport-Security: max-age=31536000; includeSubDomains; preload.',
      kitFix: `response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')`,
    },
    {
      id: 'title_length',
      category: 'SSR & First Paint',
      label: 'SSR <title> Budget (15–65 chars)',
      passed: titlePassed,
      severity: 'important',
      weight: 6,
      detail: titleText
        ? `"${titleText.slice(0, 72)}" (${titleLen} chars).`
        : 'Missing <title> element in initial SSR HTML.',
      fixHint:
        'Emit a descriptive 15–60 character <title> in SSR HTML before first byte.',
      kitFix: `import { buildPageHeadMeta, renderPageHeadHtml } from '@aisaaskit/kit/seo'\nconst head = renderPageHeadHtml(buildPageHeadMeta({ title: 'Your Product — Outcome', description, canonicalUrl }))`,
    },
    {
      id: 'meta_description',
      category: 'SSR & First Paint',
      label: 'SSR Meta Description (50–165 chars)',
      passed: descPassed,
      severity: 'important',
      weight: 6,
      detail: descText
        ? `Found meta description (${descLen} chars).`
        : 'Missing <meta name="description"> in initial SSR HTML.',
      fixHint:
        'Render a 50–160 character outcome-focused <meta name="description"> in static or Worker SSR output.',
      kitFix: `buildPageHeadMeta({ title, description: 'Clear 50-160 char value proposition with primary capability keywords.', canonicalUrl })`,
    },
    {
      id: 'canonical_tag',
      category: 'SSR & First Paint',
      label: 'Valid <link rel="canonical">',
      passed: canonicalValid,
      severity: 'important',
      weight: 6,
      detail: canonicalValid
        ? `Canonical points to ${canonicalResolved}.`
        : 'Missing or invalid <link rel="canonical" href="..."> in SSR head.',
      fixHint:
        'Declare an explicit absolute HTTPS canonical URL on every indexable route to prevent duplicate-query dilution.',
      kitFix: `<link rel="canonical" href="https://your-app.com/route" />`,
    },
    {
      id: 'single_h1',
      category: 'SSR & First Paint',
      label: 'Single Semantic <h1> Heading',
      passed: singleH1Passed,
      severity: 'critical',
      weight: 6,
      detail:
        h1Matches.length === 1
          ? `1 <h1> found: "${(h1Texts[0] ?? '').slice(0, 72)}".`
          : `Found ${h1Matches.length} <h1> elements in SSR HTML (expected exactly 1).`,
      fixHint:
        'Render exactly one primary <h1> per page in initial SSR HTML and structure subsections with <h2>/<h3>.',
      kitFix: `<h1>Ship & Autonomously Grow Profitable AI SaaS</h1>`,
    },
    {
      id: 'ssr_word_count',
      category: 'SSR & First Paint',
      label: 'Zero-JS First-Paint SSR Copy (>= 60 words)',
      passed: ssrWordsPassed,
      severity: 'critical',
      weight: 12,
      detail: isEmptySpaShell
        ? `Only ${wordCount} visible SSR words — empty client-side SPA root (<div id="root"></div>) is blank to non-JS AI crawlers.`
        : `${wordCount} visible words rendered in initial HTML without executing JavaScript.`,
      fixHint:
        'Prerender routes at build time (renderToString + scripts/prerender.mjs) or via Hono Worker SSR instead of shipping an empty CSR <div id="root"></div>.',
      kitFix: `// package.json (AISaaS Kit React 19 + Vite 6 + Hono SSR prerender)\n"build": "vite build && vite build --ssr web/src/entry-server.tsx --outDir .ssr-dist && node scripts/prerender.mjs"`,
    },
    {
      id: 'answer_capsule',
      category: 'GEO & Schema',
      label: 'Extractable GEO Answer Capsule',
      passed: answerCapsulePassed,
      severity: 'important',
      weight: 8,
      detail: hasExplicitCapsule
        ? 'Detected structured GEO AnswerCard / Short-answer summary block in SSR HTML.'
        : answerCapsulePassed
          ? `Detected extractable lead paragraph (${leadParagraphs[0]?.length ?? 0} chars) in main content.`
          : 'No AnswerCard capsule or >=60-char lead summary paragraph detected in initial HTML.',
      fixHint:
        'Place a concise 40–90 word "Short answer:" AnswerCard capsule near the top of key landing and docs pages for direct LLM citation.',
      kitFix: `<AnswerCard variant="capsule" leadLabel="Short answer:" heading="What is MyApp?" summary="MyApp is a ..." />`,
    },
    {
      id: 'jsonld_schema',
      category: 'GEO & Schema',
      label: 'Valid JSON-LD Structured Data',
      passed: jsonLdPassed,
      severity: 'important',
      weight: 8,
      detail: hasMalformedJsonLd
        ? 'Detected malformed JSON inside <script type="application/ld+json">.'
        : jsonLdPassed
          ? `Parsed ${parsedJsonLd.length} JSON-LD block(s): ${Array.from(new Set(jsonLdTypes)).join(', ')}.`
          : 'No <script type="application/ld+json"> schema blocks found in SSR HTML.',
      fixHint:
        'Emit Organization, WebPage, SoftwareApplication and BreadcrumbList JSON-LD blocks via @aisaaskit/kit/seo.',
      kitFix: `import { renderPageHeadHtml } from '@aisaaskit/kit/seo'\nrenderPageHeadHtml(headMeta, { ogImage, jsonLd: [organizationSchema, softwareAppSchema] })`,
    },
    {
      id: 'faq_parity',
      category: 'GEO & Schema',
      label: 'Visible <details> ↔ FAQPage JSON-LD Parity',
      passed: faqParityPassed,
      severity: 'recommended',
      weight: 5,
      detail: faqParityDetail,
      fixHint:
        'Drive visible <details><summary> markup and FAQPage JSON-LD from the exact same TypeScript array via buildFaqPageJsonLd(items).',
      kitFix: `import { buildFaqPageJsonLd } from '@aisaaskit/kit/seo'\nconst faqJsonLd = buildFaqPageJsonLd(faqItems)`,
    },
    {
      id: 'max_image_preview',
      category: 'GEO & Schema',
      label: 'Indexable Meta & max-image-preview:large',
      passed: maxImagePassed,
      severity: 'recommended',
      weight: 5,
      detail: hasNoindex
        ? `Page blocks indexing via robots directive ("${combinedRobots.trim()}").`
        : hasMaxImageLarge
          ? 'Explicit max-image-preview:large robots directive active for SERP & AI cards.'
          : maxImagePassed
            ? 'Page is indexable without image restrictions (tip: add max-image-preview:large explicitly).'
            : `Robots directive restricts image previews ("${combinedRobots.trim()}").`,
      fixHint:
        'Set <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" /> on public routes.',
      kitFix: `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    },
    {
      id: 'og_social_card',
      category: 'SSR & First Paint',
      label: 'Raster 1200×630 Open Graph Image (non-SVG)',
      passed: ogPassed,
      severity: 'recommended',
      weight: 6,
      detail: !ogImage
        ? 'Missing <meta property="og:image"> tag.'
        : ogIsSvg
          ? `og:image uses SVG (${ogImage}), which X, Slack and OpenGraph crawlers reject.`
          : ogIsPlaceholder
            ? `og:image still points to placeholder asset (${ogImage}).`
            : `Valid raster og:image declared (${ogImage}).`,
      fixHint:
        'Serve a 1200×630 PNG or WebP og:image (never .svg) generated via aisaaskit project assets optimize.',
      kitFix: `aisaaskit project assets optimize --json`,
    },
    {
      id: 'ai_crawlers_allowed',
      category: 'AI Discovery',
      label: 'AI Search Crawlers Allowed (GPTBot, ClaudeBot, PerplexityBot)',
      passed: aiCrawlersPassed,
      severity: 'critical',
      weight: 7,
      detail: aiCrawlersDetail,
      fixHint:
        'Allow GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and Google-Extended in public/robots.txt.',
      kitFix: `User-agent: GPTBot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /`,
    },
    {
      id: 'llms_txt',
      category: 'AI Discovery',
      label: 'Published Markdown /llms.txt (no SPA fallback)',
      passed: llmsPassed,
      severity: 'important',
      weight: 8,
      detail: llmsPassed
        ? `/llms.txt returned ${llmsBody.length} chars of structured Markdown.`
        : llmsLooksHtml
          ? '/llms.txt returned text/html SPA fallback instead of a real Markdown index.'
          : `/llms.txt missing or invalid (HTTP ${llmsRes?.status ?? 'unreachable'}).`,
      fixHint:
        'Publish a concise Markdown /llms.txt index with a > Short answer blockquote, capability bullets and canonical doc URLs.',
      kitFix: `# Your Product\n\n> Short answer: One-paragraph entity & pricing summary for LLMs.\n\n## Documentation\n- [Quickstart](https://your-app.com/docs): ...`,
    },
    {
      id: 'xml_sitemap',
      category: 'AI Discovery',
      label: 'Valid XML Sitemap (/sitemap.xml)',
      passed: sitemapPassed,
      severity: 'important',
      weight: 6,
      detail: sitemapPassed
        ? `/sitemap.xml valid (${[...sitemapBody.matchAll(/<loc>/gi)].length} <loc> entries).`
        : `/sitemap.xml missing or invalid XML (HTTP ${sitemapRes?.status ?? 'unreachable'}).`,
      fixHint:
        'Publish public/sitemap.xml listing every canonical indexable URL and reference it via Sitemap: in robots.txt.',
      kitFix: `aisaaskit qa smoke --url https://your-app.com --sitemap --json`,
    },
    {
      id: 'zero_template_leak',
      category: 'Edge & Security',
      label: 'Zero SSR Template Interpolation Leaks',
      passed: zeroLeakPassed,
      severity: 'recommended',
      weight: 5,
      detail: zeroLeakPassed
        ? '0 literal "undefined", "NaN" or "[object Object]" leaks found in SSR HTML.'
        : `Detected template leak token(s) in HTML: ${detectedLeaks.join(', ')}.`,
      fixHint:
        'Guard nullable SSR props and run aisaaskit qa seo --json in CI to block undefined/[object Object] leaks.',
      kitFix: `npx aisaaskit qa seo --url https://your-app.com`,
    },
  ]
}

export async function runLiveGeoAudit(
  rawUrl: string,
  options?: { fetcher?: typeof fetch },
): Promise<AuditReport> {
  const startedAt = Date.now()
  const rawFetcher = options?.fetcher
  const fetcher: typeof fetch =
    rawFetcher && rawFetcher !== globalThis.fetch
      ? rawFetcher
      : (input, init) => globalThis.fetch(input, init)
  const requestedUrlObj = normalizeAndValidateAuditUrl(rawUrl)

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TOTAL_TIMEOUT_MS)

  try {
    let mainRes: SafeFetchResult
    try {
      mainRes = await safeFetchWithRedirects(requestedUrlObj, {
        fetcher,
        signal: controller.signal,
        accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
      })
    } catch (err) {
      if (err instanceof AuditInputError) throw err
      const timedOut = controller.signal.aborted
      throw new AuditInputError(
        timedOut ? 'AUDIT_TIMEOUT' : 'UPSTREAM_FETCH_FAILED',
        timedOut
          ? 'Target site timed out after 7 seconds.'
          : `Could not reach target URL (${err instanceof Error ? err.message : 'network failure'}).`,
        502,
      )
    }

    const origin = mainRes.finalUrl.origin
    const fetchAux = async (path: string, accept: string): Promise<SafeFetchResult | null> => {
      try {
        const u = new URL(path, origin)
        return await safeFetchWithRedirects(u, {
          fetcher,
          signal: controller.signal,
          accept,
          maxBytes: MAX_BODY_BYTES,
        })
      } catch (err) {
        if (err instanceof AuditInputError && err.code === 'SSRF_BLOCKED') {
          throw err
        }
        return null
      }
    }

    const [robotsRes, llmsRes, sitemapRes] = await Promise.all([
      fetchAux('/robots.txt', 'text/plain,*/*;q=0.8'),
      fetchAux('/llms.txt', 'text/markdown,text/plain,*/*;q=0.8'),
      fetchAux('/sitemap.xml', 'application/xml,text/xml,*/*;q=0.8'),
    ])

    const checks = evaluateAuditChecks({
      finalUrl: mainRes.finalUrl,
      pageStatus: mainRes.status,
      pageHeaders: mainRes.headers,
      html: mainRes.body,
      robotsRes,
      llmsRes,
      sitemapRes,
    })

    const score = checks.reduce((sum, c) => sum + (c.passed ? c.weight : 0), 0)
    const grade = scoreToGrade(score)
    const passedCount = checks.filter((c) => c.passed).length
    const failedCount = checks.length - passedCount
    const durationMs = Math.max(1, Date.now() - startedAt)
    const targetUrl = mainRes.finalUrl.toString()
    const badgeUrl = `https://aisaaskit.app/api/audit/badge.svg?score=${score}&grade=${encodeURIComponent(grade)}`
    const badgeMarkdown = `[![2026 GEO & SSR Readiness](${badgeUrl})](https://aisaaskit.app/audit)`

    const topFixes = checks
      .filter((c) => !c.passed)
      .slice(0, 3)
      .map((c) => c.label)
    const summary =
      failedCount === 0
        ? `${mainRes.finalUrl.hostname} passed all 15/15 2026 AI Search / GEO & Edge SSR readiness checks (${score}/100, Grade ${grade}).`
        : `${mainRes.finalUrl.hostname} scored ${score}/100 (Grade ${grade}, ${passedCount}/15 passed). Priority fixes: ${topFixes.join('; ')}.`

    return {
      ok: true,
      targetUrl,
      requestedUrl: requestedUrlObj.toString(),
      redirectCount: mainRes.redirectCount,
      fetchedAt: new Date().toISOString(),
      durationMs,
      score,
      grade,
      passedCount,
      failedCount,
      totalChecks: checks.length,
      checks,
      summary,
      badgeUrl,
      badgeMarkdown,
      cliCommand: `npx aisaaskit qa seo --url ${targetUrl}`,
    }
  } finally {
    clearTimeout(timeoutId)
  }
}

const GRADE_COLORS: Record<AuditGrade, string> = {
  'A+': '#0b7a4b',
  A: '#0b7a4b',
  B: '#1238ed',
  C: '#b45309',
  D: '#b91c1c',
  F: '#b91c1c',
}

export function sanitizeBadgeParams(
  rawScore: string | undefined,
  rawGrade: string | undefined,
): { score: number; grade: AuditGrade; color: string } {
  const parsed = Number.parseInt(rawScore ?? '', 10)
  const score = Number.isFinite(parsed)
    ? Math.min(100, Math.max(0, Math.trunc(parsed)))
    : 0
  const normalizedGrade = (rawGrade ?? '').trim().toUpperCase()
  const grade: AuditGrade = (VALID_AUDIT_GRADES as readonly string[]).includes(
    normalizedGrade,
  )
    ? (normalizedGrade as AuditGrade)
    : scoreToGrade(score)
  return { score, grade, color: GRADE_COLORS[grade] }
}

export function renderAuditBadgeSvg(
  rawScore: string | undefined,
  rawGrade: string | undefined,
): string {
  const { score, grade, color } = sanitizeBadgeParams(rawScore, rawGrade)
  const leftText = '2026 GEO &amp; SSR'
  const rightText = `${score}/100 (${grade})`
  const leftWidth = 114
  const rightWidth = rightText.length >= 12 ? 98 : 90
  const totalWidth = leftWidth + rightWidth
  const leftCenter = Math.round(leftWidth / 2)
  const rightCenter = leftWidth + Math.round(rightWidth / 2)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="20" role="img" aria-label="2026 GEO and SSR: ${rightText}">
  <title>2026 GEO &amp; SSR: ${rightText}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#fff" stop-opacity=".12"/>
    <stop offset="1" stop-opacity=".12"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="4" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${leftWidth}" height="20" fill="#10131b"/>
    <rect x="${leftWidth}" width="${rightWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="Verdana,DejaVu Sans,Geneva,sans-serif" font-size="11">
    <text x="${leftCenter}" y="14" fill="#010101" fill-opacity=".3">${leftText}</text>
    <text x="${leftCenter}" y="13.5">${leftText}</text>
    <text x="${rightCenter}" y="14" fill="#010101" fill-opacity=".3" font-weight="bold">${rightText}</text>
    <text x="${rightCenter}" y="13.5" font-weight="bold">${rightText}</text>
  </g>
</svg>`
}
