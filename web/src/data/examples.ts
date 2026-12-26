import {
  install,
  createCmd,
  init,
  evaluate,
  baseline,
  verify,
  deploy,
  qa,
} from '../../../shared/builder.js'

export const equip = `${install}
aisaaskit skill install --global --agent claude
aisaaskit mcp config --client claude
aisaaskit next --json
aisaaskit meta next --json`

export const discover = `aisaaskit discover brief "invoice extractor" --json
${createCmd}
cd my-app
pnpm install
pnpm dev`

export const agentSdk = `import { z } from 'zod'
import {
  createAgentLoop,
  createAgentHttpHandler,
  defineAgentTool,
} from '@aisaaskit/kit/agent'
import {
  createHttpSandboxAdapter,
  createSandboxTools,
  sandboxUsageToCostRecord,
} from '@aisaaskit/kit/sandbox'

const summarizeTool = defineAgentTool({
  name: 'save_summary',
  description: 'Save a structured review note',
  parameters: z.object({ title: z.string(), body: z.string() }),
  requireApproval: 'always',
  risk: 'medium',
  execute: async (args) => ({ saved: args.title }),
})

const sandbox = createHttpSandboxAdapter({
  baseUrl: env.SANDBOX_URL,
  apiKey: env.SANDBOX_API_KEY,
  sandboxId: actorId,
})

const agent = createAgentLoop({
  router,
  model: 'default',
  sessionStore,
  tools: [
    summarizeTool,
    ...createSandboxTools(sandbox, {
      network: 'off',
      requireExecApproval: true,
      onUsage: (u) => forwardCost(sandboxUsageToCostRecord(u, { projectId, env: 'production', actorKey: actorId })),
    }),
  ],
  maxSteps: 10,
  maxCostUsd: 0.25,
})

export const handleAgent = createAgentHttpHandler(agent, {
  basePath: '/api/agent',
  defaultStream: true,
  lazySandbox: true,
  resolveActorKey: () => actorId,
})`

export const runtimeSdk = `import { Hono } from 'hono'
import { createCloudflareD1Adapter } from '@aisaaskit/kit/adapters'
import { createDynamicAiRouter } from '@aisaaskit/kit/ai'
import { createDynamicAgentCapabilities } from '@aisaaskit/kit/agent-skills'
import { createTrackingRoutes } from '@aisaaskit/kit/tracking'
import { tracking } from '../shared/tracking'

const app = new Hono()

// First-party POST /e collector with automatic QA traffic isolation
createTrackingRoutes(app, {
  projectId: 'my-app',
  events: tracking.events,
})

// Dynamic per-site AI routing + Console-registered Skills/MCP/Sandbox policy
export function makeRuntime(env: Env) {
  const db = createCloudflareD1Adapter(env.DB)
  const router = createDynamicAiRouter({
    projectId: 'my-app',
    environment: 'production',
    env,
    defaultRoute: {
      primary: { model: 'openai/gpt-4.1-mini' },
      fallbacks: [{ model: 'anthropic/claude-sonnet-4' }],
    },
  })
  const capabilities = createDynamicAgentCapabilities({
    projectId: 'my-app',
    environment: 'production',
    env,
  })
  return { db, router, capabilities }
}`

export const growthCli = `npx aisaaskit qa seo --url https://your-app.com
aisaaskit growth sync status --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth keyword-expand --project my-app --env production --json
aisaaskit growth seo-matrix --project my-app --env production --json
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/ --dry-run --json`

export const quick = install + '\n' + init + '\ncd my-app\npnpm install\npnpm dev'
export const mount = baseline + '\naisaaskit project add agent --json\n' + verify
export const sandbox = `aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json
# Local dev / CI / single-tenant runner (Linux with bubblewrap):
npm i -g @aisaaskit/sandbox-runner
SANDBOX_ISOLATION=bwrap SANDBOX_DISABLE_NETWORK=true aisaas-sandbox-runner`

export const examples: ReadonlyArray<readonly [string, string, string]> = [
  [
    'Equip Coding Agent',
    equip,
    'Install the CLI, equip all 16 pure aisaaskit-* L0–L2 skills, print MCP config, and inspect your next single-project or platform-evolution step.',
  ],
  [
    'Agent + Sandbox (SDK)',
    agentSdk,
    'Portable Web-Standard Request/Response handler with approval-gated tools, maxCostUsd caps, lazySandbox lifecycle and per-second compute telemetry.',
  ],
  [
    'Edge Runtime + Tracking (SDK)',
    runtimeSdk,
    'Swap D1 for Node SQLite, PostgreSQL or MySQL via SqlDatabaseAdapter; hot-reload AI routing & capabilities from Console and isolate ?utm_source=qa traffic automatically.',
  ],
  [
    'Discover & Scaffold (CLI)',
    discover,
    'Validate demand before building, scaffold with create-aisaaskit and start the local development server.',
  ],
  [
    'Growth & 2026 GEO (CLI)',
    growthCli,
    'Audit any live URL in 10s, check analytics freshness, run 8D diagnosis, expand non-cannibalizing keywords, probe the SEO/GEO matrix and push IndexNow URLs.',
  ],
]

export { evaluate, deploy, qa }
