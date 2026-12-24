import React from 'react'
import { EXIT_CODES } from '@aisaaskit/core/contracts'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { version } from '../../data/landing.js'

const REASONS = [
  'Command completed. Read the verdict before continuing.',
  'Execution failed. Inspect the error reason.',
  'Invalid arguments or unknown command. Check the schema.',
  'A required capability is unavailable.',
  'Authentication or approval is required.',
  'The operation timed out. Check its state before retrying.',
  'Access was denied. Check the account and permissions.',
  'A verification gate failed. Resolve the failed checks.',
  'The configured budget was exceeded.',
  'The request conflicts with an existing contract.',
] as const

export function DocsCliPage() {
  return (
    <DocsLayout
      description="Discover commands from the installed CLI, inspect their effects and handle JSON results in a shell or coding agent."
      illustration={{
        src: '/img/ecosystem-packages.webp',
        alt: 'Isometric illustration of the unified aisaaskit CLI block connected to core contracts and modular runtime blocks',
        caption:
          'Progressive schema discovery across the 12+3 CLI service taxonomy with strict exit codes 0..9.',
      }}
    >
      <AnswerCard
        id="cli-short-answer"
        variant="capsule"
        eyebrow="Short answer · Agent-first CLI"
        heading="Structured JSON CLI with built-in SEO/GEO and Playwright QA"
        leadLabel="Short answer:"
        summary="The aisaaskit CLI exposes 12+3 command domains with progressive schema discovery (schema --json), deterministic exit codes 0..9, built-in 15-rule SEO/GEO auditing (aisaaskit qa seo), headless Playwright/Chromium browser walkthroughs (aisaaskit qa walkthrough --browser with ?utm_source=qa isolation) and human-gated Cloudflare Workers deployment plans."
      />
      <h2>Discover a command</h2>
      <p>
        Start at the service list. Narrow the query to a domain and then a command.
        The compact response includes its input schema, side effects, risk and
        confirmation requirements.
      </p>
      <Code
        code={
          'aisaaskit --help\naisaaskit schema --json\naisaaskit schema project --json\naisaaskit schema env.diff --compact --json\naisaaskit schema "project init" --compact --json'
        }
      />
      <p>
        Both dot-notation (<code>schema env.diff</code>) and quoted command paths
        resolve directly to the level-3 schema. Mistyped CLI flags return a
        structured <code>UNKNOWN_FLAG</code> notice with a <code>Did you mean</code>{' '}
        suggestion instead of silent ignores.
      </p>

      <h2 id="discover">Pre-build market discovery</h2>
      <p>
        Before running <code>project init</code>, validate demand at zero cost with
        autocomplete expansion, SERP composition probes, Hacker News/GitHub/Reddit
        pain mining, competitor inspection and RDAP domain availability checks.
      </p>
      <Code
        code={
          'aisaaskit discover brief "invoice extractor" --json\naisaaskit discover pain "pdf invoice api" --json\naisaaskit discover spy https://example.com --json\naisaaskit discover domain invoicepilot.app --json'
        }
      />

      <h2 id="release">What changed in v{version} (v0.3 line)</h2>
      <p>
        The <code>v0.3</code> release line (latest <code>v{version}</code>) builds
        on the unified 12+3 CLI service taxonomy (<code>project</code>,{' '}
        <code>console</code>, <code>workspace</code>, <code>ai</code>,{' '}
        <code>ops</code>, <code>growth</code>), dynamic per-device OAuth tokens (
        <code>aisaas_usr_...</code>) and React 19 + Vite + Tailwind CSS v4 + Hono
        templates:
      </p>
      <ul>
        <li>
          <strong>Dynamic capabilities &amp; sandbox compute billing:</strong>{' '}
          <code>aisaaskit ai capabilities show/set</code> manages per-site runtime
          Skills, external MCP servers (strictly by <code>auth_secret_name</code>)
          and Sandbox billing/lifecycle policy;{' '}
          <code>aisaaskit ai sandbox costs</code> queries LLM vs. Sandbox compute
          splits from Console; scaffolded <code>server/agent.ts</code> hot-reloads
          capabilities via <code>createDynamicAgentCapabilities</code> (60s TTL).
        </li>
        <li>
          <strong>Agent &amp; Sandbox verification:</strong>{' '}
          <code>aisaaskit ai sandbox verify</code> audits Protocol v2 contracts,{' '}
          <code>lazySandbox</code> lifecycle wiring and live runner/site security
          probes (<code>--dir</code>, <code>--sandbox-url</code>,{' '}
          <code>--app-url</code>), alongside E2B Firecracker and Cloudflare
          Containers adapters.
        </li>
        <li>
          <strong>Hosted MCP &amp; expanded QA/env gates:</strong>{' '}
          <code>@aisaaskit/kit/mcp-server</code> mounts Streamable HTTP JSON-RPC 2.0
          endpoints verified by <code>aisaaskit qa mcp</code>,{' '}
          <code>aisaaskit qa smoke --sitemap</code> checks every published sitemap
          URL, and <code>aisaaskit env diff --from/--to</code> compares keys across
          local, sandbox and production.
        </li>
        <li>
          <strong>Distribution PR sync &amp; agent DX:</strong>{' '}
          <code>aisaaskit growth distribution sync-prs</code> reconciles live GitHub
          PR states back to Console, <code>aisaaskit schema env.diff</code> adds
          progressive dot-notation lookup, and mistyped flags surface{' '}
          <code>UNKNOWN_FLAG</code> <code>Did you mean</code> notices.
        </li>
      </ul>
      <Code
        code={
          'aisaaskit schema env.diff --compact --json\naisaaskit env diff --from sandbox --to production --json\naisaaskit ai capabilities show --project my-app --env production --json\naisaaskit ai sandbox costs --project my-app --env production --json\naisaaskit ai sandbox verify --dir . --json\naisaaskit qa mcp --url https://aisaaskit.app/mcp --json\naisaaskit qa smoke --url https://aisaaskit.app --sitemap --json'
        }
      />

      <h3>Compare contracts</h3>
      <p>
        With no paths, the CLI looks for a cached baseline. Inspect{' '}
        <code>baseline_source</code> to confirm the comparison. With one path, it
        compares the specified snapshot to your workspace. Two paths compare saved
        snapshots.
      </p>
      <Code
        code={
          'aisaaskit project graph diff --json\naisaaskit project graph export --out .aisaas/base.json --json\n# Make your changes before comparing\naisaaskit project graph diff .aisaas/base.json --json'
        }
      />

      <h3>Investigate failures &amp; run Playwright walkthroughs</h3>
      <p>
        For a linked sandbox, group failures from logs. To inspect specific pages
        in headless Playwright/Chromium (desktop 1280px and mobile 390px with
        automatic <code>?utm_source=qa</code> isolation), pass comma-separated
        paths to <code>--routes</code> instead of scanning the entire site.
      </p>
      <Code
        code={
          'aisaaskit project logs --failures --env sandbox --json\naisaaskit qa walkthrough --env sandbox --browser --routes / --json'
        }
      />
      <p>
        See <a href="/docs/agent#replay">Protocol v2 changes</a> for stream recovery
        and cancellation, or{' '}
        <a href="/docs/evals#latest">review a deployment plan</a>.
      </p>

      <h2>Service reference (12+3 taxonomy)</h2>
      <p>
        Use <code>--help</code> before running writes. Execute project commands
        inside the repository or pass <code>--project &lt;id&gt;</code>. Sign in via
        dynamic OAuth separately for each remote environment.
      </p>
      {(
        [
          [
            'Discovery and project lifecycle (project)',
            'aisaaskit discover --help\naisaaskit project --help\naisaaskit project init my-app --template tool-first --json\naisaaskit project inspect --json\naisaaskit project verify --json\naisaaskit doctor --json',
          ],
          [
            'AISaaS Console, Workspaces & auth (console, workspace, login/logout)',
            'aisaaskit login --env sandbox\naisaaskit whoami --env sandbox --json\naisaaskit workspace list --json\naisaaskit workspace invite --help\naisaaskit console status --json\naisaaskit console profile list --json\naisaaskit console policy show --json\naisaaskit logout --env sandbox',
          ],
          [
            'Environment, database, delivery & QA (env, db, deploy, qa)',
            'aisaaskit env check --env sandbox --json\naisaaskit env diff --from sandbox --to production --json\naisaaskit db status --env sandbox --json\naisaaskit deploy --help\naisaaskit qa seo --json\naisaaskit qa mcp --url https://aisaaskit.app/mcp --json\naisaaskit qa smoke --url https://aisaaskit.app --sitemap --json\naisaaskit qa walkthrough --serve --browser --all-pages --json',
          ],
          [
            'AI gateways, routing, capabilities, evals & sandbox (ai, skill, mcp)',
            'aisaaskit ai --help\naisaaskit ai gateways list --json\naisaaskit ai routing show --project my-app --env sandbox --json\naisaaskit ai capabilities show --project my-app --env production --json\naisaaskit ai sandbox costs --project my-app --env production --json\naisaaskit ai eval run --json\naisaaskit ai sandbox verify --dir . --json\naisaaskit skill list --json\naisaaskit mcp config --client claude',
          ],
          [
            'Growth, promotion & operations (growth, ops)',
            'aisaaskit growth audit --env production --json\naisaaskit growth diagnose --project my-app --days 7 --env production --json\naisaaskit growth distribution sync-prs --project my-app --env production --json\naisaaskit growth promote kit --help\naisaaskit ops ticket --help\naisaaskit ops memory --help',
          ],
        ] as const
      ).map(([label, code]) => (
        <Code key={label} label={label} code={code} />
      ))}

      <h2>Exit codes</h2>
      <p>
        When parsing <code>--json</code>, inspect <code>ok</code>,{' '}
        <code>status</code>, <code>verdict</code> and <code>error.exit_code</code>.
        An inconclusive verdict leaves evidence missing even when the process exits
        successfully.
      </p>
      <dl>
        {Object.entries(EXIT_CODES).map(([name, n]) => (
          <div key={name}>
            <dt>
              {n} · {name}
            </dt>
            <dd>{REASONS[n]}</dd>
          </div>
        ))}
      </dl>
    </DocsLayout>
  )
}
