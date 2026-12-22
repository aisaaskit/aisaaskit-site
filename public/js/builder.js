export const install = 'npm i -g aisaaskit'
export const createCmd = 'npm create aisaaskit@latest my-app'
export const init = 'aisaaskit app init my-app --template tool-first'
export const baseline =
  'aisaaskit app graph export --out .aisaas/base.json --json'
export const verify =
  'aisaaskit app graph diff .aisaas/base.json --json\naisaaskit app verify --json'
export const deploy =
  'aisaaskit env check --env sandbox --json\naisaaskit deploy plan --env sandbox --json\n# Review the plan, then enter its plan_id\nread -r PLAN_ID\naisaaskit deploy push --env sandbox --plan "$PLAN_ID" --json'
export const qa =
  'aisaaskit qa smoke --env sandbox --json\naisaaskit qa walkthrough --env sandbox --browser --all-pages --json'
export const evaluate = 'aisaaskit agent eval run --json'
export function build(
  name = 'my-app',
  sandbox = false,
  steps = 10,
  budget = 0.25,
  release = false,
  storage = 'r2',
) {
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
  const add =
    'aisaaskit app add agent' + (sandbox ? ' --with-sandbox' : '') + ' --json'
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
    'aisaaskit qa walkthrough --serve --browser --routes /copilot --json',
  ]
  if (release)
    commands.push(
      '# Sign in, provision bindings and commit reviewed changes first',
      'aisaaskit env check --env sandbox --json',
      'aisaaskit deploy plan --env sandbox --json',
      '# Stop and review. Use latest only if the reviewed plan is still newest.',
      'aisaaskit deploy push --env sandbox --plan latest --json',
      qa,
    )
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
    ...(sandbox ? ['  resolveSandbox: () => sandboxAdapter,'] : []),
    '})',
  ].join('\n')
  return {
    commands: commands.join('\n'),
    code,
    add,
    workspace: workspaces[storage],
  }
}

export const copilot = `---
import AgentChat from '../components/blocks/AgentChat.astro'
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Agent workspace</title>
    <link rel="canonical" href={new URL('/copilot', Astro.site)} />
    <meta name="description" content="Review tool requests and download generated files." />
    <meta name="robots" content="noindex" />
  </head>
  <body>
    <main>
      <h1>Agent workspace</h1>
      <p>Describe your task and attach any files the agent needs.
        Review the proposed action and arguments before approving a tool.
        You can decline a request, stop a run or review the conversation
        in the session list. Completed files appear in the output panel.</p>
      <AgentChat />
    </main>
  </body>
</html>`

const workspaces = {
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
