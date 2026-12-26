export type WorkspaceStorageKind = 'r2' | 'd1' | 'memory'
export type SandboxProviderOption = 'auto' | 'e2b' | 'cloudflare' | 'http'

export const install = 'npm i -g aisaaskit'
export const createCmd = 'npm create aisaaskit@latest my-app'
export const init = 'aisaaskit project init my-app --template tool-first'
export const baseline =
  'aisaaskit project graph export --out .aisaas/base.json --json'
export const verify =
  'aisaaskit project graph diff .aisaas/base.json --json\naisaaskit project verify --json'
export const deploy =
  'aisaaskit project env check --env sandbox --json\naisaaskit deploy plan --env sandbox --json\n# Review the plan, then enter its plan_id\nread -r PLAN_ID\naisaaskit deploy push --env sandbox --plan "$PLAN_ID" --json'
export const qa =
  'aisaaskit qa smoke --env sandbox --json\naisaaskit qa walkthrough --env sandbox --browser --all-pages --json'
export const evaluate = 'aisaaskit ai eval run --json'

const VALID_PROVIDERS = new Set<string>(['auto', 'e2b', 'cloudflare', 'http'])

export interface BuildResult {
  commands: string
  code: string
  add: string
  workspace: string
}

export function build(
  name = 'my-app',
  sandbox = false,
  steps = 10,
  budget = 0.25,
  release = false,
  storage: string = 'r2',
  sandboxProvider: string = 'auto',
): BuildResult {
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) || name.length > 40)
    throw Error(
      'Use up to 40 lowercase letters, digits and single hyphens. Start with a letter.',
    )
  if (
    !Number.isInteger(steps) ||
    steps < 1 ||
    steps > 50 ||
    !Number.isFinite(budget) ||
    budget < 0.01 ||
    budget > 10
  )
    throw Error('Choose 1–50 steps and a cost limit from $0.01 to $10.')
  if (!Object.hasOwn(workspaces, storage))
    throw Error('Choose a workspace backend.')
  if (!VALID_PROVIDERS.has(sandboxProvider))
    throw Error('Choose a valid sandbox provider (auto, e2b, cloudflare, http).')

  const providerFlag =
    sandbox && sandboxProvider !== 'auto'
      ? ` --sandbox-provider ${sandboxProvider}`
      : ''
  const add =
    'aisaaskit project add agent' +
    (sandbox ? ' --with-sandbox' + providerFlag : '') +
    ' --json'

  const commands = [
    install,
    init.replace('my-app', name) + (storage === 'memory' ? ' --minimal' : ''),
    'cd ' + name,
    'pnpm install',
    baseline,
    add,
    '# Apply both server edits and add the copilot page below',
    evaluate,
    verify,
    ...(sandbox ? ['aisaaskit ai sandbox verify --dir . --json'] : []),
    'aisaaskit qa walkthrough --serve --browser --routes /copilot --json',
  ]

  if (release)
    commands.push(
      '# Sign in, provision bindings and commit reviewed changes first',
      'aisaaskit project env check --env sandbox --json',
      'aisaaskit deploy plan --env sandbox --json',
      '# Stop and review. Use latest only if the reviewed plan is still newest.',
      'aisaaskit deploy push --env sandbox --plan latest --json',
      qa,
    )

  const sandboxLines = sandbox
    ? sandboxProvider === 'e2b'
      ? [
          '  resolveSandbox: () => getSandboxAdapter(),',
          '  lazySandbox: true,',
          '  destroySandboxAfterBatch: true,',
        ]
      : sandboxProvider === 'cloudflare'
        ? [
            '  resolveSandbox: () => getSandboxAdapter(),',
            '  lazySandbox: true,',
          ]
        : [
            '  resolveSandbox: () => sandboxAdapter,',
            '  lazySandbox: true,',
          ]
    : []

  const code = [
    'const agent = createAgentLoop({',
    '  router,',
    "  model: 'default',",
    '  sessionStore,',
    '  tools,',
    '  maxSteps: ' + steps + ',',
    '  maxCostUsd: ' + budget + ',',
    '})',
    '',
    'return createAgentHandlers(agent, {',
    "  basePath: '/api/agent',",
    '  defaultStream: true,',
    '  resolveActorKey: () => actorOwnerId,',
    '  resolveWorkspaceFs: () => workspaceFs,',
    ...sandboxLines,
    '})',
  ].join('\n')

  return {
    commands: commands.join('\n'),
    code,
    add,
    workspace: workspaces[storage as WorkspaceStorageKind],
  }
}

export const copilot = `import { AgentChat } from '../components/AgentChat'

export function CopilotPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-semibold">Agent workspace</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Describe your task and attach any files the agent needs. Review the
        proposed action and arguments before approving a tool. You can decline a
        request, stop a run or review the conversation in the session list.
        Completed files appear in the output panel.
      </p>
      <AgentChat />
    </main>
  )
}`

const workspaces: Record<WorkspaceStorageKind, string> = {
  r2: `const r2Bucket = env.STORAGE ?? env.R2
const workspaceFs = r2Bucket
  ? createR2WorkspaceFS({
      storage: createCloudflareR2Storage(r2Bucket),
      ownerId: actorOwnerId,
    })
  : env.DB
    ? createSqlWorkspaceFS({
        db: createCloudflareD1Adapter(env.DB),
        ownerId: actorOwnerId,
      })
    : getFallbackMemoryWorkspace(actorOwnerId)`,
  d1: `const r2Bucket = null
if (!env.DB) throw new Error('Missing D1 binding: DB')
const workspaceFs = createSqlWorkspaceFS({
  db: createCloudflareD1Adapter(env.DB),
  ownerId: actorOwnerId,
})`,
  memory: `const r2Bucket = null
const workspaceFs = getFallbackMemoryWorkspace(actorOwnerId)`,
}
