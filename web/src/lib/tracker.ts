import {
  getBrowserTracker as getKitTracker,
  type BrowserTracker,
  type BrowserTrackerOptions,
} from '@aisaaskit/kit/browser'
import { isBotOrHeadlessUserAgent } from '../../../shared/tracking.js'

export { detectBrowserEnv, getTrackerRequestHeaders, isQaSession } from '@aisaaskit/kit/browser'

let cachedTracker: BrowserTracker | null = null

export function isAutomatedBrowser(): boolean {
  if (typeof navigator === 'undefined') return false
  if (navigator.webdriver === true) return true
  return isBotOrHeadlessUserAgent(navigator.userAgent)
}

/** First-party telemetry singleton for `aisaaskit`; env auto-detected from hostname. */
export function getBrowserTracker(env?: BrowserTrackerOptions['env']): BrowserTracker | null {
  if (typeof window === 'undefined') return null
  if (!cachedTracker || env) {
    const automated = isAutomatedBrowser()
    cachedTracker = getKitTracker({
      endpoint: '/e',
      projectId: 'aisaaskit',
      env,
      ...(automated ? { isInternal: true } : {}),
    })
  }
  return cachedTracker
}

export function trackSiteEvent(
  eventName: 'page_engaged' | 'tool_started' | 'tool_generated' | 'export_copied',
  properties?: Record<string, string | number | boolean | null>,
): void {
  if (typeof window === 'undefined') return
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return
  try {
    const t = getBrowserTracker()
    if (!t) return
    t.track(eventName, properties)
    void t.flush()
  } catch {
    // Best-effort client telemetry; never interrupt UI interactions
  }
}
