import { z } from 'zod'

/**
 * Matches known search crawlers, AI search bots, headless browsers, and synthetic HTTP
 * clients so server and browser telemetry never misclassify automated visits as human.
 */
export const BOT_OR_HEADLESS_UA_RE =
  /(?:headlesschrome|playwright|puppeteer|phantomjs|selenium|webdriver|chrome-lighthouse|\blighthouse\b|pagespeed|gtmetrix|pingdom|uptimerobot|statuscake|datadog|synthetic|\bgooglebot\b|\bbingbot\b|bingpreview|\bgptbot\b|oai-searchbot|chatgpt-user|\bclaudebot\b|claude-searchbot|perplexitybot|google-extended|applebot|amazonbot|ahrefsbot|semrushbot|yandexbot|duckduckbot|baiduspider|facebookexternalhit|twitterbot|linkedinbot|whatsapp|\bslurp\b|\bcrawler\b|\bspider\b|\bbot\b|\bcurl\/|\bwget\/|\bhttpie\b|python-requests|python-urllib|\baxios\/|node-fetch|\bundici\b|go-http-client|libwww-perl|\bscrapy\b)/i

export function isBotOrHeadlessUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return false
  return BOT_OR_HEADLESS_UA_RE.test(ua)
}

const QA_UTM_VALUES = new Set(['qa', 'internal', 'playwright', 'patrol', 'synthetic'])

/**
 * True when an event's relative `path` string carries QA or internal query markers
 * (`?utm_source=qa`, `?internal=1`, `?qa=1|true`), catching cases where `Referer` is absent.
 */
export function hasQaOrInternalPathParam(path: string | null | undefined): boolean {
  if (!path || !path.includes('?')) return false
  try {
    const parsed = new URL(path, 'https://aisaaskit.invalid')
    for (const [rawKey, rawVal] of parsed.searchParams.entries()) {
      const key = rawKey.trim().toLowerCase()
      const val = rawVal.trim().toLowerCase()
      if (key === 'qa' && (val === '1' || val === 'true')) return true
      if (key === 'internal' && val === '1') return true
      if (key === 'utm_source' && QA_UTM_VALUES.has(val)) return true
    }
  } catch {
    return false
  }
  return false
}

// First-party telemetry events collected via @aisaaskit/kit/tracking (POST /e & POST /api/events)
// with automatic QA/internal/bot traffic isolation (?utm_source=qa, internal=1, X-AISaaS-QA: 1, bot UAs).
export const tracking = {
  events: {
    page_engaged: {
      source: 'client',
      passive: false,
      properties: z.object({}).passthrough(),
    },
    tool_started: {
      source: 'client',
      passive: false,
      properties: z.object({}).passthrough(),
    },
    tool_generated: {
      source: 'client',
      passive: false,
      properties: z.object({}).passthrough(),
    },
    export_copied: {
      source: 'client',
      passive: false,
      properties: z.object({}).passthrough(),
    },
  },
} as const
