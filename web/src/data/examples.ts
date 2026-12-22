import {
  install,
  createCmd,
  init,
  evaluate,
  baseline,
  verify,
  deploy,
  qa,
} from '../../../public/js/builder.js'
export const equip = `${install}
aisaaskit skill install --global --agent claude
aisaaskit mcp config --client claude
aisaaskit login --env sandbox`
export const discover = `aisaaskit discover brief "invoice extractor" --json
${createCmd}
cd my-app
pnpm install
pnpm dev`
export const quick = install + '\n' + init + '\ncd my-app\npnpm install\npnpm dev'
export const mount = baseline + '\naisaaskit app add agent --json\n' + verify
export const sandbox = `aisaaskit app add agent --with-sandbox --json
# On the Linux runner host, with bubblewrap installed
npm i -g @aisaaskit/sandbox-runner
SANDBOX_ISOLATION=bwrap SANDBOX_DISABLE_NETWORK=true aisaas-sandbox-runner`
export const examples = [
  [
    'Equip Coding Agent',
    equip,
    'Install the CLI, equip all 9 official skills, print MCP config for your agent and sign in to the Control Plane.',
  ],
  [
    'Discover & Scaffold',
    discover,
    'Validate demand before building, scaffold with create-aisaaskit and start the local Worker.',
  ],
  [
    'Agent & Sandbox',
    baseline + '\n' + sandbox + '\n' + verify,
    'Adds server/agent.ts, AgentChat.astro and tests/agent.eval.ts. Shell calls require approval; keep the Linux bwrap runner private.',
  ],
  [
    'Eval, Deploy & Growth',
    evaluate +
      '\n' +
      deploy +
      '\n' +
      qa +
      '\naisaaskit growth diagnose --app my-app --days 7 --env production --json',
    'Run one step at a time after sandbox login. Stop on any failed or inconclusive gate.',
  ],
]
