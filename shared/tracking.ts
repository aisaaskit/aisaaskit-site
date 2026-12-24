import { z } from 'zod'

// First-party telemetry events collected via @aisaaskit/kit/tracking (POST /e)
// with automatic QA traffic isolation (?utm_source=qa, X-AISaaS-QA: 1).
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
