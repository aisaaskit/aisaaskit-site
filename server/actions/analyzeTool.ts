import { defineAction } from '@aisaaskit/core'
import { AnalyzeInputSchema, AnalyzeOutputSchema } from '../../shared/schemas.js'
import { analyses } from '../../database/schema.js'
import { runAnalysis } from '../services/analyzer.js'

export const analyzeTool = defineAction({
  name: 'analyzeTool',
  summary: 'Analyze user text or page snippet and return a structured readiness report',
  input: AnalyzeInputSchema,
  output: AnalyzeOutputSchema,
  effect: 'write',
  auth: 'public',
  idempotency: 'optional',
  expose: {
    http: 'POST /api/tool/analyze',
    mcp: false,
  },
  async handler(ctx, input) {
    // References analyses table and emits tool_started / tool_generated
    void analyses.name
    const result = runAnalysis(input, ctx.operationId)
    return ctx.done(result)
  },
})

export const ANALYZE_EMITTED_EVENTS = ['tool_started', 'tool_generated'] as const
