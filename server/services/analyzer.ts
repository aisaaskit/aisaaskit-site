import type { AnalyzeInput, AnalyzeOutput } from '../../shared/schemas.js'

export function runAnalysis(input: AnalyzeInput, operationId: string): AnalyzeOutput {
  const trimmed = input.input.trim()
  const words = trimmed.split(/\s+/).filter(Boolean)
  const wordCount = words.length
  const hasHeadings = /(?:^|\n)#{1,3}\s+/.test(trimmed) || /<h[1-3]\b/i.test(trimmed)
  const hasLinks = /https?:\/\/|<a\s+href=/i.test(trimmed)

  let score = 50
  if (wordCount >= 30) score += 20
  if (wordCount >= 80) score += 10
  if (hasHeadings) score += 10
  if (hasLinks) score += 10
  score = Math.min(100, score)

  const recommendations: string[] = []
  if (wordCount < 60) {
    recommendations.push('Expand visible copy to at least 60 words for stronger SSR crawlability.')
  }
  if (!hasHeadings) {
    recommendations.push('Add clear hierarchical headings (H1/H2) to improve AI snippet extraction.')
  }
  if (!hasLinks) {
    recommendations.push('Include authoritative native reference links.')
  }
  if (recommendations.length === 0) {
    recommendations.push('Content structure meets baseline clarity and extraction benchmarks.')
  }

  return {
    operation_id: operationId,
    score,
    summary:
      input.mode === 'detailed'
        ? `Analyzed ${wordCount} words in detailed mode with readiness score ${score}/100.`
        : `Analyzed ${wordCount} words with readiness score ${score}/100.`,
    word_count: wordCount,
    recommendations,
    generated_at: new Date().toISOString(),
  }
}
