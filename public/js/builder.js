export const install =
  'npm i -g @aisaaskit/cli && aisaas app init my-app --template tool-first'
export const baseline = 'aisaas app graph export --out .aisaas/base.json --json'
export const verify =
  'aisaas app graph export --out .aisaas/head.json --json\naisaas app graph diff .aisaas/base.json .aisaas/head.json --json\naisaas app verify --json'
export const deploy =
  'aisaas env check --env sandbox --json\naisaas deploy plan --env sandbox --json\n# Review the plan, then enter its plan_id\nread -r PLAN_ID\naisaas deploy push --env sandbox --plan "$PLAN_ID" --json'
export const qa =
  'aisaas qa smoke --env sandbox --json\naisaas qa walkthrough --env sandbox --browser --all-pages --json'
export const evaluate = 'aisaas agent eval run --json'
export function build(
  name = 'my-app',
  sandbox = false,
  steps = 10,
  budget = 0.25,
  release = false,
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
  const add =
    'aisaas app add agent' + (sandbox ? ' --with-sandbox' : '') + ' --json'
  const commands = [
    install.replace('my-app', name),
    'cd ' + name,
    'pnpm install',
    baseline,
    add,
    '# Apply the server/agent.ts edit below, then run',
    evaluate,
    verify,
  ]
  if (release)
    commands.push(
      '# After signing in and provisioning sandbox resources',
      deploy,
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
  return { commands: commands.join('\n'), code, add }
}
