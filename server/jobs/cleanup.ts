import { analyses } from '../../database/schema.js'

export interface CleanupResult {
  table: string
  cleaned: number
  executed_at: string
}

export async function runCleanupJob(): Promise<CleanupResult> {
  return {
    table: analyses.name,
    cleaned: 0,
    executed_at: new Date().toISOString(),
  }
}
