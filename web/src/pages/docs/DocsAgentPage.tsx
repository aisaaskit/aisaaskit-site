import React from 'react'
import { copilot } from '../../../../shared/builder.js'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { sandbox } from '../../data/examples.js'

export function DocsAgentPage() {
  return (
    <DocsLayout
      heading="Agents & sandbox"
      description="Add a stateful agent to a tool-first app. Stream model and tool events, pause sensitive actions for review and return generated files to their owner."
      illustration={{
        src: '/img/agent-sandbox.webp',
        alt: 'Isometric illustration of an AI processor linked through a shield approval checkpoint into an air-gapped Linux sandbox cube',
        caption:
          'Protocol v2 streaming: model execution pauses at the approval gate before touching isolated sandboxes.',
      }}
    >
      <AnswerCard
        id="agent-short-answer"
        variant="capsule"
        eyebrow="Short answer · Approval-gated agents & microVM sandboxes"
        heading="Build cost-capped, approval-gated AI agents on Cloudflare Workers"
        leadLabel="Short answer:"
        summary="@aisaaskit/kit/agent and @aisaaskit/kit/sandbox run resumable Protocol v2 SSE agents on Cloudflare Workers with per-run maxCostUsd and maxSteps cost guardrails, human-in-the-loop tool approvals, durable R2/D1 WorkspaceFS and lazy E2B Firecracker or Cloudflare Containers microVMs billed per second into AISaaS Console unit economics."
      />
      <Code code="aisaaskit project add agent --json" />
      <p>
        Choose the <a href="#runner">sandbox variant</a> instead for shell access.
        The scaffold wires <code>registerAgentRoutes(app)</code>, issues a
        server-managed <code>HttpOnly</code> <code>aisaas_agent_sid</code> cookie
        for <code>/api/agent/*</code> and creates a request-scoped agent with a
        router, dynamic capabilities resolver, session store and tools. Use a
        verified actor identity for private data.
      </p>

      <h2 id="copilot">Mount the React copilot page</h2>
      <p>
        Save this as <code>web/src/pages/CopilotPage.tsx</code> and register the{' '}
        <code>/copilot</code> route. The CLI creates the native React{' '}
        <code>web/src/components/AgentChat.tsx</code> component and API routes
        (zero vanilla DOM shims). Your page determines where the interface appears.
      </p>
      <Code label="web/src/pages/CopilotPage.tsx" code={copilot} />
      <Code code="aisaaskit qa walkthrough --serve --browser --routes /copilot --json" />
      <p>
        To refresh an existing chat UI, review local changes and run{' '}
        <code>aisaaskit project add agent --update-ui --json</code>. This updates{' '}
        <code>web/src/components/AgentChat.tsx</code>, leaving your server
        implementation intact. Check that your router forwards{' '}
        <code>/api/agent/*</code> to the handlers.
      </p>

      <h2>Protocol v2 streaming</h2>
      <p>
        POST a JSON prompt to <code>/api/agent/chat</code> with{' '}
        <code>Accept: text/event-stream</code>. Each frame has an id made from the
        run ID and sequence number, an event name and a JSON data field. Track{' '}
        <code>runId</code>, <code>seq</code> and the ISO timestamp <code>ts</code>{' '}
        across the run.
      </p>
      <dl>
        {(
          [
            [
              'tool_input_available',
              'The arguments are ready. Render them as text before execution.',
            ],
            [
              'tool_approval_requested',
              'Review risk, reason and sessionAllowable for this call. The aggregate approval_required event follows.',
            ],
            ['tool_execution_start', 'Mark the approved tool as running.'],
            [
              'tool_output_delta',
              'Append the stdout or stderr chunk to the matching tool call.',
            ],
            [
              'tool_execution_end',
              'Inspect exitCode, timedOut, cancelled or declined when present.',
            ],
            [
              'file_created',
              'Offer the returned downloadUrl for a generated output.',
            ],
            ['usage', 'Read the step’s token counts, costUsd and totalCostUsd.'],
          ] as const
        ).map(([term, desc]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{desc}</dd>
          </div>
        ))}
      </dl>

      <h2 id="replay">Resume, cancel and replay</h2>
      <p>
        Use the same actor identity (or the server-issued <code>HttpOnly</code>{' '}
        <code>aisaas_agent_sid</code> cookie) and the default{' '}
        <code>/api/agent</code> prefix for each request. The native React{' '}
        <code>&lt;AgentChat /&gt;</code> client speaks the full Protocol v2 wire
        contract (<code>prompt</code>, <code>decisions</code>,{' '}
        <code>editedArgs</code>, <code>?dir=outputs</code>), reconnects after an
        interrupted stream, switches sessions, retries turns and automatically
        rotates stale <code>403</code> sessions in <code>localStorage</code>.
      </p>
      <dl>
        <div>
          <dt>GET /runs/:runId/events</dt>
          <dd>
            Send the last received frame ID as <code>Last-Event-ID</code>. Replay
            resumes after that sequence within the retained event history.
          </dd>
        </div>
        <div>
          <dt>POST /runs/:runId/cancel</dt>
          <dd>
            Request cancellation of an active run. A cancelled run ends with{' '}
            <code>cancelled: true</code>. Check the final state before retrying.
          </dd>
        </div>
        <div>
          <dt>GET /sessions/:id</dt>
          <dd>
            Match each tool call ID to <code>toolRecords</code> to restore its
            status, duration and exit code where available.
          </dd>
        </div>
        <div>
          <dt>POST /chat</dt>
          <dd>
            Supply <code>sessionId</code> and <code>regenerateFrom: "last"</code> to
            retry. To edit, use the user message ID and a replacement prompt. Later
            turns are discarded when branching from that message.
          </dd>
        </div>
      </dl>

      <h2>Approval decisions</h2>
      <p>
        POST decisions keyed by tool call ID to <code>/api/agent/approve</code>.
        Approve once, choose Always allow for eligible calls in the current session,
        edit arguments or deny with a reason. High-risk tools cannot receive session
        approval. Reading untrusted input can force another review.
      </p>
      <Code
        label="approval.ts"
        code={`export function approveOnce(sessionId: string, toolCallId: string) {
  return {
    sessionId,
    decisions: { [toolCallId]: { approved: true, scope: 'once' } }
  }
}`}
      />
      <p>
        Send <code>editedArgs</code> to replace the arguments. The runtime validates
        them again. Invalid edits return <code>INVALID_EDITED_ARGS</code>. For a
        denial, set <code>approved</code> to false and include <code>reason</code>.
      </p>

      <h2>WorkspaceFS</h2>
      <p>
        Choose memory, R2 or SQL storage from{' '}
        <code>@aisaaskit/kit/workspace-fs</code>. The scaffold prefers R2, then D1,
        then in-memory storage. The SQL implementation (<code>SqlWorkspaceFS</code>)
        encodes binary content in its existing text column. Use{' '}
        <code>readBytes</code> for a lossless round trip. The prompt receives
        metadata. Write user files to <code>/workspace/outputs/</code>, list them
        with <code>GET /api/agent/files?dir=outputs</code> and follow the
        actor-scoped download URL. List conversations at{' '}
        <code>GET /api/agent/sessions</code>.
      </p>
      <p>
        Long sessions automatically compact older context when token thresholds are
        reached and offload oversized tool outputs into workspace artifacts so the
        model can inspect slices on demand via the built-in{' '}
        <code>artifact_read</code> tool.
      </p>

      <h2 id="runner">Isolated shell execution</h2>
      <p>
        Scaffold sandbox execution directly with{' '}
        <code>--sandbox-provider &lt;auto|e2b|cloudflare|http&gt;</code>. All
        generated handlers enable <code>lazySandbox: true</code> so uploads, file
        listing and pure-edge turns trigger zero microVM wake-ups, while approved
        outputs sync back to durable R2/D1 storage before optional{' '}
        <code>destroySandboxAfterBatch: true</code> teardown.
      </p>
      <Code
        code={`# Managed Firecracker microVMs (E2B) — lazy boot + destroy after batch
aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json

# Cloudflare Containers (@cloudflare/sandbox)
aisaaskit project add agent --with-sandbox --sandbox-provider cloudflare --json`}
      />
      <p>
        For public multi-tenant production, back <code>@aisaaskit/kit/sandbox</code>{' '}
        with hardware microVM isolation: Cloudflare Containers via{' '}
        <code>createCloudflareNativeSandboxAdapter</code> (
        <code>@cloudflare/sandbox</code>) or managed Firecracker microVMs via{' '}
        <code>createE2BSandboxAdapter</code> (<code>e2b</code>). Wrap either adapter
        with the <code>lazySandbox</code> lifecycle so containers or microVMs boot
        on demand only when a shell tool is invoked, keeping idle chat turns
        zero-cost.
      </p>
      <Code
        label="production-sandbox.ts"
        code={`import {
  createCloudflareNativeSandboxAdapter,
  createE2BSandboxAdapter,
  createSandboxTools,
} from '@aisaaskit/kit/sandbox'

// Option 1 (recommended on Cloudflare): native @cloudflare/sandbox DO container
export function cfSandboxTools(sandboxId: string, container: any, files: any) {
  const adapter = createCloudflareNativeSandboxAdapter({ sandboxId, container, files })
  return createSandboxTools(adapter, { requireExecApproval: true })
}

// Option 2 (managed Firecracker microVMs): E2B lazy adapter
export function e2bSandboxTools(sandboxId: string, create: () => Promise<any>, apiKey: string) {
  const adapter = createE2BSandboxAdapter({ sandboxId, sandbox: create, knownSecrets: [apiKey] })
  return createSandboxTools(adapter, { requireExecApproval: true })
}`}
      />
      <p>
        For local development, CI, or single-tenant self-hosting, run{' '}
        <code>@aisaaskit/sandbox-runner</code> on a Linux host with bubblewrap
        installed and set <code>SANDBOX_URL</code> + <code>SANDBOX_API_KEY</code>.
        Because <code>sandbox-runner</code> shares the host kernel, do not expose it
        directly to untrusted public multi-tenant traffic without an outer microVM,
        gVisor, or Kata boundary.
      </p>
      <Code code={sandbox} />
      <Code
        label="local-runner.ts"
        code={`import { createHttpSandboxAdapter, createSandboxTools }
  from '@aisaaskit/kit/sandbox'

export function runner(baseUrl: string, apiKey: string, sandboxId: string) {
  const adapter = createHttpSandboxAdapter({ baseUrl, apiKey, sandboxId })
  return createSandboxTools(adapter, {
    network: 'off', requireExecApproval: true, requireWriteApproval: true
  })
}`}
      />

      <h2 id="verify">Verify Protocol v2 &amp; live sandbox security</h2>
      <p>
        Run <code>aisaaskit ai sandbox verify</code> before shipping to audit local
        Protocol v2 contracts and <code>lazySandbox</code> wiring, probe a live HTTP
        sandbox runner (<code>/healthz</code>, <code>401</code> auth gate, traversal
        jail, binary round-trip, SSE <code>/exec/stream</code> and{' '}
        <code>network: "off"</code> egress isolation) or smoke-test a deployed
        site&apos;s <code>/api/agent/*</code> endpoints with cross-actor isolation
        checks.
      </p>
      <Code
        label="Agent + Sandbox verification"
        code={`aisaaskit ai sandbox verify --dir . --json
# Replace with your own self-hosted @aisaaskit/sandbox-runner endpoint:
aisaaskit ai sandbox verify --sandbox-url https://sandbox-runner.your-domain.example --json
aisaaskit ai sandbox verify --app-url https://my-app-sandbox.workers.dev --json`}
      />

      <h2 id="governance">Dynamic capabilities &amp; sandbox compute billing</h2>
      <p>
        Register runtime public <code>SKILL.md</code> URLs, external MCP servers
        (strictly by <code>auth_secret_name</code> — plaintext keys are rejected
        with <code>400</code>) and Sandbox pricing/lifecycle rules per project and
        environment in Console (<code>/ai</code>) or via CLI. Scaffolded{' '}
        <code>server/agent.ts</code> handlers hot-reload these settings through{' '}
        <code>createDynamicAgentCapabilities</code> (60s TTL cache, Service Binding
        preferred) and fall back cleanly to <code>AGENT_SKILLS_JSON</code> and{' '}
        <code>MCP_SERVERS_JSON</code> when unconfigured.
      </p>
      <Code
        label="Capabilities registry & sandbox compute costs"
        code={`aisaaskit ai capabilities show --project my-app --env production --json
aisaaskit ai capabilities set --project my-app --env production --file capabilities.json --json
aisaaskit ai sandbox costs --project my-app --env production --json`}
      />
      <p>
        Every <code>bash_exec</code> invocation emits a{' '}
        <code>SandboxUsageEvent</code> mapped via{' '}
        <code>sandboxUsageToCostRecord</code> into the existing{' '}
        <code>usage-costs/batch</code> pipeline (
        <code>feature: &quot;sandbox_exec&quot;</code>). Console Unit Economics (
        <code>/economics</code>) splits LLM inference vs. Sandbox compute burn and
        folds both into negative-margin subscriber alerts.
      </p>
    </DocsLayout>
  )
}
