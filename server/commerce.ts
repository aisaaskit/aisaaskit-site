import type { Context, Hono } from 'hono'
import {
  createCommerce,
  parseSanitizedPaddleError,
  sanitizeNextPath,
  type BillingPlanAvailability as KitBillingPlanAvailability,
  type CommerceStatement,
  type PlanDefinition,
  type SanitizedPaddleError,
} from '@aisaaskit/kit/commerce'
import type { EnvBindings } from './index'
import { KIT_CHECKOUT_CSP } from './kit.js'
import { enabled, event } from './workspace'

type Bindings = { Bindings: EnvBindings }
type CommerceEnvBindings = EnvBindings & {
  PADDLE_MONTHLY_PLAN_LABEL?: string
  PADDLE_LIFETIME_PLAN_LABEL?: string
}

export type CanonicalBillingPlan = 'pro_monthly' | 'lifetime'
export type BillingPlanAvailability = Omit<
  KitBillingPlanAvailability,
  'id' | 'interval'
> & {
  id: CanonicalBillingPlan
  interval: 'month' | 'one_time'
}
export { parseSanitizedPaddleError, sanitizeNextPath, type SanitizedPaddleError }

/**
 * Plan catalog for `aisaaskit`.
 * Customize prices, add credit packs (`grantsPro: false`, `credits`), or attach
 * lifecycle `hooks` (`onAccountCreated`, `onPaymentConfirmed`, `onSubscriptionChanged`,
 * `onRefund`, `resolveActivePlan`, `extendAccountMe`) here without forking `@aisaaskit/kit/commerce`.
 */
export const COMMERCE_PLANS: readonly PlanDefinition[] = [
  {
    id: 'pro_monthly',
    label: 'Pro Monthly',
    labelEnvKey: 'PADDLE_MONTHLY_PLAN_LABEL',
    mode: 'subscription',
    interval: 'month',
    amountCents: 1900,
    priceEnvKeys: ['PADDLE_MONTHLY_PRICE_ID', 'PADDLE_PRICE_ID'],
    aliases: ['pro', 'monthly'],
  },
  {
    id: 'lifetime',
    label: 'Lifetime Pass',
    labelEnvKey: 'PADDLE_LIFETIME_PLAN_LABEL',
    mode: 'one_time',
    amountCents: 4900,
    // Lifetime / one-time plan NEVER falls back to monthly PADDLE_PRICE_ID
    priceEnvKeys: ['PADDLE_LIFETIME_PRICE_ID'],
    aliases: ['pass', 'pro_pack', 'one_time'],
  },
]

export const commerce = createCommerce({
  plans: COMMERCE_PLANS,
  defaultPlan: 'pro_monthly',
  projectId: 'aisaaskit',
  billingEnabled: () => enabled('billing'),
  checkoutCsp: KIT_CHECKOUT_CSP,
  analytics: enabled('analytics')
    ? {
        recordEvent: (c, name, props, eventId, visitorId) =>
          event(
            c as Context<Bindings>,
            name,
            props,
            eventId,
            visitorId,
          ) as unknown as CommerceStatement,
      }
    : undefined,
})

export const getSession = commerce.getSession
export const session = commerce.getSession

export function normalizeBillingPlan(
  raw?: string | null,
): CanonicalBillingPlan | null {
  return commerce.normalizePlan(raw) as CanonicalBillingPlan | null
}

export function resolvePlanPriceId(
  env: EnvBindings | undefined,
  rawPlan?: string | null,
): { plan: CanonicalBillingPlan; priceId: string | null; envVar: string } | null {
  return commerce.resolvePlanPriceId(env, rawPlan) as {
    plan: CanonicalBillingPlan
    priceId: string | null
    envVar: string
  } | null
}

export function getAvailablePlans(
  env?: CommerceEnvBindings,
): BillingPlanAvailability[] {
  return commerce.getAvailablePlans(env) as BillingPlanAvailability[]
}

export async function handleBillingConfig(c: Context<Bindings>) {
  return commerce.handleBillingConfig(c)
}

export async function handleAuthStatus(c: Context<Bindings>) {
  return commerce.handleAuthStatus(c)
}

export async function handleAuthLogout(c: Context<Bindings>) {
  return commerce.handleAuthLogout(c)
}

export function registerCommerce(app: Hono<Bindings>) {
  commerce.register(app)
}
