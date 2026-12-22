import { describe, expect, it } from 'vitest'
import { analyzeTool } from '../server/actions/analyzeTool.js'
import { runAnalysis } from '../server/services/analyzer.js'
import { classifyTraffic } from '@aisaaskit/kit/tracking'

describe('aisaaskit core tool', () => {
  it('scores structured content deterministically', () => {
    const res = runAnalysis(
      {
        input: '# Heading\nThis sample page provides clear details and links to https://example.com for instant verification.',
        mode: 'quick',
      },
      'op-test-001',
    )
    expect(res.score).toBeGreaterThanOrEqual(70)
    expect(res.operation_id).toBe('op-test-001')
  })

  it('executes analyzeTool through @aisaaskit/core defineAction contract', async () => {
    const res = await analyzeTool.execute(
      { requestId: 'req-test-001', operationId: 'op-test-002' },
      {
        input: '# Heading\nThis sample page provides clear details and links to https://example.com for instant verification.',
        mode: 'quick',
      },
    )
    expect(res.ok).toBe(true)
    expect(res.terminal).toBe('done')
    expect(res.data.score).toBeGreaterThanOrEqual(70)
    expect(res.data.operation_id).toBe('op-test-002')
  })

  it('isolates utm_source=qa traffic as internal', () => {
    const req = new Request('https://example.com/e?utm_source=qa', { method: 'POST' })
    const res = classifyTraffic(req, {
      event_name: 'tool_started',
      visitor_id: 'user-123',
      path: '/',
      props: {},
    })
    expect(res.is_internal).toBe(true)
    expect(res.traffic).toBe('internal')
  })
})
