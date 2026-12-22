import type { TargetEnv } from '@aisaaskit/core'
import { createCheckoutCsp } from '@aisaaskit/kit/billing'

/**
 * Shared @aisaaskit/kit runtime helpers for `aisaaskit`.
 * Every export here is wired directly into `server/index.ts` and `server/commerce.ts`.
 */
export const KIT_CHECKOUT_CSP = createCheckoutCsp(['paddle', 'stripe'])

export function resolveTargetEnv(env?: string): TargetEnv {
  const normalized = env?.trim().toLowerCase()
  return normalized === 'local' || normalized === 'sandbox' || normalized === 'production'
    ? normalized
    : 'production'
}
