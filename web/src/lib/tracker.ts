import {
  getBrowserTracker as getKitTracker,
  type BrowserTracker,
  type BrowserTrackerOptions,
} from '@aisaaskit/kit/browser'

export { detectBrowserEnv, getTrackerRequestHeaders, isQaSession } from '@aisaaskit/kit/browser'

/** First-party telemetry singleton for `aisaaskit`; env auto-detected from hostname. */
export const getBrowserTracker = (env?: BrowserTrackerOptions['env']): BrowserTracker =>
  getKitTracker({ endpoint: '/e', projectId: 'aisaaskit', env })

export const tracker: BrowserTracker = getBrowserTracker()
