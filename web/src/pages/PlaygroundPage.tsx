import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  build,
  copilot,
  type BuildResult,
  type SandboxProviderOption,
  type WorkspaceStorageKind,
} from '../../../shared/builder.js'
import { Code } from '../components/Code.js'
import { Layout } from '../components/Layout.js'
import { ResultSpacer } from '../components/ResultSpacer.js'
import { version } from '../data/landing.js'
import { trackSiteEvent } from '../lib/tracker.js'

const STORAGE_NOTES: Record<WorkspaceStorageKind, string> = {
  r2: 'Bind STORAGE or R2 for files and DB for D1 fallback. Without either, files live in memory.',
  d1: 'Bind DB to D1. SQL WorkspaceFS preserves binary bytes. Remove unused R2 bindings only if no other part of your app needs them.',
  memory:
    'The minimal Worker has no database bindings. Files and sessions in memory can disappear when the isolate restarts.',
}

const INITIAL_OUTPUT = build()

export function PlaygroundPage() {
  const [project, setProject] = useState('my-app')
  const [storage, setStorage] = useState<WorkspaceStorageKind>('r2')
  const [previousStorage, setPreviousStorage] = useState<WorkspaceStorageKind>('r2')
  const [steps, setSteps] = useState('10')
  const [cost, setCost] = useState('0.25')
  const [sandbox, setSandbox] = useState(false)
  const [sandboxProvider, setSandboxProvider] = useState<SandboxProviderOption>('auto')
  const [release, setRelease] = useState(false)

  const lastValidRef = useRef<BuildResult>(INITIAL_OUTPUT)
  const trackedStartRef = useRef(false)
  const hasEditedRef = useRef(false)

  const markInteracted = () => {
    hasEditedRef.current = true
    if (!trackedStartRef.current) {
      trackedStartRef.current = true
      trackSiteEvent('tool_started', { tool: 'playground' })
    }
  }

  const { output, error } = useMemo(() => {
    try {
      const next = build(
        project,
        sandbox,
        Number(steps),
        Number(cost),
        release,
        storage,
        sandboxProvider,
      )
      lastValidRef.current = next
      return { output: next, error: '' }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      return {
        output: lastValidRef.current,
        error: `${msg} Showing the last valid setup.`,
      }
    }
  }, [project, sandbox, steps, cost, release, storage, sandboxProvider])

  useEffect(() => {
    if (!hasEditedRef.current || error) return
    const timer = window.setTimeout(() => {
      trackSiteEvent('tool_generated', {
        tool: 'playground',
        sandbox,
        sandboxProvider,
        storage,
      })
    }, 600)
    return () => window.clearTimeout(timer)
  }, [output, error, sandbox, sandboxProvider, storage])

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault()
    setProject('my-app')
    setStorage('r2')
    setPreviousStorage('r2')
    setSteps('10')
    setCost('0.25')
    setSandbox(false)
    setSandboxProvider('auto')
    setRelease(false)
  }

  const minimal = storage === 'memory'

  return (
    <Layout>
      <div className="wrap inner">
        <div className="eyebrow">Playground / v{version}</div>
        <h1>CLI command builder</h1>
        <p className="intro">
          Configure a tool-first app and preview the code as you type. Everything
          runs in this browser. No keys, model calls or deployments.
        </p>
        <div className="builder">
          <form
            id="builder"
            onSubmit={(e) => {
              e.preventDefault()
              trackSiteEvent('tool_generated', {
                tool: 'playground',
                sandbox,
                sandboxProvider,
                storage,
              })
            }}
            onReset={handleReset}
          >
            <h2>Project settings</h2>
            <label>
              Project name
              <input
                name="project"
                value={project}
                maxLength={40}
                required
                autoComplete="off"
                spellCheck={false}
                onChange={(e) => {
                  markInteracted()
                  setProject(e.target.value)
                }}
              />
            </label>
            <label>
              Workspace storage
              <select
                name="storage"
                value={storage}
                onChange={(e) => {
                  markInteracted()
                  const next = e.target.value as WorkspaceStorageKind
                  setStorage(next)
                  if (next !== 'memory') setPreviousStorage(next)
                }}
              >
                <option value="r2">R2 + D1 fallback</option>
                <option value="d1">D1 SQL</option>
                <option value="memory">Minimal (no DB)</option>
              </select>
            </label>
            <label className="check">
              <input
                name="minimal"
                type="checkbox"
                checked={minimal}
                onChange={(e) => {
                  markInteracted()
                  setStorage(e.target.checked ? 'memory' : previousStorage)
                }}
              />
              Use --minimal
            </label>
            <label>
              Max steps per run
              <input
                name="steps"
                type="number"
                min={1}
                max={50}
                value={steps}
                onChange={(e) => {
                  markInteracted()
                  setSteps(e.target.value)
                }}
              />
            </label>
            <label>
              Cost limit per run (USD)
              <input
                name="cost"
                type="number"
                min={0.01}
                max={10}
                step={0.01}
                value={cost}
                onChange={(e) => {
                  markInteracted()
                  setCost(e.target.value)
                }}
              />
            </label>
            <label className="check">
              <input
                name="sandbox"
                type="checkbox"
                checked={sandbox}
                onChange={(e) => {
                  markInteracted()
                  setSandbox(e.target.checked)
                }}
              />
              Add an isolated runner
            </label>
            {sandbox ? (
              <label>
                Sandbox provider
                <select
                  name="sandboxProvider"
                  value={sandboxProvider}
                  onChange={(e) => {
                    markInteracted()
                    setSandboxProvider(e.target.value as SandboxProviderOption)
                  }}
                >
                  <option value="auto">auto (Cloudflare DO / HTTP fallback)</option>
                  <option value="e2b">e2b (Firecracker microVM + batch teardown)</option>
                  <option value="cloudflare">cloudflare (@cloudflare/sandbox Container)</option>
                  <option value="http">http (Self-hosted bwrap sandbox-runner)</option>
                </select>
              </label>
            ) : null}
            <label className="check">
              <input
                name="release"
                type="checkbox"
                checked={release}
                onChange={(e) => {
                  markInteracted()
                  setRelease(e.target.checked)
                }}
              />
              Include sandbox deployment
            </label>
            <button className="button" type="reset">
              Reset settings
            </button>
            <p id="error" role="alert">
              {error}
            </p>
          </form>
          <ResultSpacer
            minHeight="480px"
            label="Generated setup"
            className={error ? 'paused' : undefined}
          >
            <Code id="commands" label="01 / Terminal" code={output.commands} />
            <p>
              Run one step at a time. After adding the agent, edit{' '}
              <code>createRequestAgentHandlers</code> in{' '}
              <code>server/agent.ts</code>. Replace the block starting at{' '}
              <code>const r2Bucket</code> and ending just before{' '}
              <code>const workspaceTools</code>.
            </p>
            <Code
              id="storage-code"
              label="02 / WorkspaceFS"
              code={output.workspace}
            />
            <p id="storage-note">{STORAGE_NOTES[storage]}</p>
            <p>
              Replace the block from <code>const agent = createAgentLoop</code>{' '}
              through the return of <code>createAgentHandlers</code>.
            </p>
            <Code id="agent" label="03 / server/agent.ts" code={output.code} />
            <p>
              Create the React page below and register <code>/copilot</code> before
              running the route check. Worker edge SEO/GEO meta injection runs in{' '}
              <code>server/index.ts</code>. The CLI adds{' '}
              <code>web/src/components/AgentChat.tsx</code> and API handlers
              separately.
            </p>
            <Code
              id="copilot"
              label="04 / web/src/pages/CopilotPage.tsx"
              code={copilot}
            />
            <p id="runner-note" hidden={!sandbox}>
              {sandboxProvider === 'e2b' ? (
                <>
                  Install <code>e2b</code> and set <code>E2B_API_KEY</code> on the
                  Worker.{' '}
                  <a href="/docs/agent#runner">Configure E2B microVMs</a> before
                  using shell tools.
                </>
              ) : sandboxProvider === 'cloudflare' ? (
                <>
                  Bind <code>SANDBOX</code> to Cloudflare Containers (
                  <code>@cloudflare/sandbox</code>).{' '}
                  <a href="/docs/agent#runner">Configure Cloudflare Containers</a>{' '}
                  before using shell tools.
                </>
              ) : (
                <>
                  Set <code>SANDBOX_URL</code> and <code>SANDBOX_API_KEY</code> on
                  the Worker (or bind Cloudflare Containers / E2B).{' '}
                  <a href="/docs/agent#runner">Configure the sandbox runtime</a>{' '}
                  before using shell tools.
                </>
              )}
            </p>
            <p>
              For live inference, configure the model gateway on the server. The
              generated eval uses scripted responses.{' '}
              <a href="/docs/evals">Review release prerequisites →</a>
            </p>
            <details>
              <summary>Maintenance commands</summary>
              <p>
                Use these separately. Review local UI edits before refreshing{' '}
                <code>web/src/components/AgentChat.tsx</code>. The logs command
                needs a linked project and sandbox access.
              </p>
              <Code
                code={
                  'aisaaskit skill install --agent codex --only aisaaskit-dev --dry-run --json\naisaaskit project graph diff --json\naisaaskit project add agent --update-ui --json\naisaaskit project logs --env sandbox --failures --json'
                }
              />
              <p>
                <a href="/docs/agent#replay">
                  Resume streams, cancel turns and replay session history →
                </a>
              </p>
            </details>
          </ResultSpacer>
        </div>
      </div>
    </Layout>
  )
}
