import { z } from 'zod'

export interface TrackingEventDef<T extends z.ZodTypeAny = z.ZodTypeAny> {
  source: 'client' | 'server' | 'both'
  passive: boolean
  properties: T
  destinations: ReadonlyArray<'first_party' | 'ga4'>
}

export function defineTracking<
  TEvents extends Record<string, TrackingEventDef>,
>(config: { events: TEvents }) {
  return config
}

export const tracking = defineTracking({
  events: {
    page_view: {
      source: 'client',
      passive: true,
      properties: z.object({}).passthrough(),
      destinations: ['first_party'],
    },
    page_engaged: {
      source: 'client',
      passive: false,
      properties: z.object({
        trigger: z.enum(['scroll', 'tap', 'key', 'time']),
      }),
      destinations: ['first_party'],
    },
    tool_started: {
      source: 'both',
      passive: false,
      properties: z.object({
        mode: z.enum(['quick', 'detailed']),
      }),
      destinations: ['first_party', 'ga4'],
    },
    tool_generated: {
      source: 'server',
      passive: false,
      properties: z.object({
        durationMs: z.number().int().nonnegative(),
        score: z.number().int().min(0).max(100),
      }),
      destinations: ['first_party', 'ga4'],
    },
    signed_in: {
      source: 'server',
      passive: false,
      properties: z.object({}),
      destinations: ['first_party'],
    },
    payment_confirmed: {
      source: 'server',
      passive: false,
      properties: z.object({}),
      destinations: ['first_party'],
    },
    payment_revoked: {
      source: 'server',
      passive: false,
      properties: z.object({}),
      destinations: ['first_party'],
    },
    demo_paid: {
      source: 'server',
      passive: false,
      properties: z.object({}),
      destinations: ['first_party'],
    },
    csv_exported: {
      source: 'server',
      passive: false,
      properties: z.object({}),
      destinations: ['first_party'],
    },
    export_copied: {
      source: 'client',
      passive: false,
      properties: z.object({
        format: z.enum(['text', 'json']),
      }),
      destinations: ['first_party'],
    },
    upgrade_intent: {
      source: 'server',
      passive: false,
      properties: z.object({
        placement: z.string(),
      }),
      destinations: ['first_party', 'ga4'],
    },
  },
})

export type TrackingEventName = keyof typeof tracking.events

export const ALLOWED_TRACKING_EVENTS = new Set<string>(
  Object.keys(tracking.events),
)
