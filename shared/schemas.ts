import { z } from 'zod'

export const AnalyzeInputSchema = z.object({
  input: z.string().trim().min(3, 'Provide at least 3 characters to analyze').max(10000),
  mode: z.enum(['quick', 'detailed']).default('quick'),
})
export type AnalyzeInput = z.infer<typeof AnalyzeInputSchema>

export const AnalyzeOutputSchema = z.object({
  operation_id: z.string().min(1),
  score: z.number().int().min(0).max(100),
  summary: z.string().min(1),
  word_count: z.number().int().nonnegative(),
  recommendations: z.array(z.string()),
  generated_at: z.string().datetime(),
})
export type AnalyzeOutput = z.infer<typeof AnalyzeOutputSchema>
