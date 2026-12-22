import {
  install,
  evaluate,
  baseline,
  verify,
  deploy,
  qa,
} from '../../../public/js/builder.js'
export const quick = install + '\ncd my-app\npnpm install\npnpm dev'
export const mount = baseline + '\naisaas app add agent --json\n' + verify
export const sandbox = `aisaas app add agent --with-sandbox --json
# On the Linux runner host, with bubblewrap installed
npm i -g @aisaaskit/sandbox-runner
SANDBOX_ISOLATION=bwrap SANDBOX_DISABLE_NETWORK=true aisaas-sandbox-runner`
export const examples = [
  [
    'Quickstart CLI',
    quick,
    'Run in a new directory with Node.js, npm and pnpm installed.',
  ],
  [
    'Mount AI Agent',
    mount,
    'Run at the project root. The CLI creates server/agent.ts and tests/agent.eval.ts.',
  ],
  [
    'Sandbox & Approval',
    sandbox,
    'Choose this variant on a fresh app. Shell calls require approval. Keep the runner private and configure its API key.',
  ],
  [
    'Agent Eval & Deploy',
    evaluate + '\n' + deploy + '\n' + qa,
    'Run one step at a time after sandbox login and provisioning. Stop on a failed or inconclusive gate.',
  ],
]
