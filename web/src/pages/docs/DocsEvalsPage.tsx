import React from 'react'
import { deploy, evaluate, qa } from '../../../../shared/builder.js'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { FaqAccordion } from '../../components/FaqAccordion.js'
import { ResponsivePicture } from '../../components/ResponsivePicture.js'
import type { ComparisonRow, FaqItem } from '../../data/landing.js'

const EVAL_GATES: readonly ComparisonRow[] = [
  {
    metric: 'Canary Agent Evals',
    version: 'aisaaskit ai eval run',
    purpose:
      'Runs deterministic tool/budget checks and LLM rubric judges with a deliberately failing canary case to detect invalid judges.',
  },
  {
    metric: '15-Rule SEO/GEO Audit',
    version: 'aisaaskit qa seo',
    purpose:
      'Verifies zero-JS SSR first paint, canonical tags, 1200x630 OG metadata, AnswerCard capsules, 1:1 FAQPage JSON-LD and AI crawler access.',
  },
  {
    metric: 'Playwright Walkthrough',
    version: 'aisaaskit qa walkthrough --browser',
    purpose:
      'Drives desktop (1280px) and mobile (390px) Chromium journeys with Axe WCAG AA checks and automatic ?utm_source=qa traffic isolation.',
  },
  {
    metric: 'Sitemap & MCP Smoke',
    version: 'qa smoke --sitemap · qa mcp',
    purpose:
      'Confirms every sitemap URL returns HTTP 200 with HSTS/CSP headers and validates Streamable HTTP JSON-RPC 2.0 /mcp endpoints.',
  },
]

export const DOCS_EVALS_FAQ: readonly FaqItem[] = [
  {
    question:
      'How do Playwright walkthroughs avoid polluting production analytics in AISaaS Kit?',
    answer:
      'aisaaskit qa walkthrough --browser automatically appends ?utm_source=qa and sends X-AISaaS-QA: 1 headers, while @aisaaskit/kit/tracking and server bot/headless UA middleware classify synthetic runs as internal or bot traffic so human conversion funnels remain clean.',
  },
  {
    question: 'What is a canary check in aisaaskit ai eval run?',
    answer:
      'A canary is an intentionally flawed test case that the evaluation judge must reject. If the canary passes, the CLI returns invalid_judge and stops release promotion until the rubric or judge is fixed.',
  },
]

export function DocsEvalsPage() {
  return (
    <DocsLayout
      description="Check an agent against a repeatable suite, inspect the judge and verify the deployed application in a real browser."
      illustration={{
        src: '/img/evals-canary.webp',
        alt: 'Isometric illustration of an optical judge scanner inspecting data cubes and deflecting a fractured canary cube',
        caption:
          'Canary-gated LLM judges and headless Chromium walkthroughs verify releases before promotion.',
      }}
    >
      <AnswerCard
        id="evals-short-answer"
        variant="capsule"
        eyebrow="Short answer · Verification gates"
        heading="Canary evals + Playwright walkthroughs before production"
        leadLabel="Short answer:"
        summary="Before promoting a Cloudflare Workers release, AISaaS Kit runs scripted and LLM-judged canary evaluations (aisaaskit ai eval run --push), 15-rule static SEO/GEO audits (qa seo), sitemap smoke checks (qa smoke --sitemap) and headless Playwright desktop/mobile browser walkthroughs (qa walkthrough --browser) with automatic ?utm_source=qa traffic isolation."
      />
      <h2>Run a local suite</h2>
      <p>
        After <code>project add agent</code>, inspect <code>tests/agent.eval.ts</code>
        . Scripted turns let the suite test tool use, approval pauses and file output
        without paying for inference. Add deterministic assertions such as{' '}
        <code>expectToolsCalled</code> and <code>expectBudgetUnder</code>. Use{' '}
        <code>expectRubric</code> with your own LLM judge for qualitative criteria.
      </p>
      <Code
        code={
          evaluate +
          '\n# Compare the IDs from two saved runs\nread -r BASELINE\nread -r CANDIDATE\naisaaskit ai eval compare "$BASELINE" "$CANDIDATE" --json'
        }
      />

      <h2>Check the canary</h2>
      <p>
        A canary is a deliberately wrong case that the judge should reject. A
        survivor yields <code>invalid_judge</code>. A suite with no scored cases is
        inconclusive. Stop in either case. Review failures, cost and latency against
        the baseline before accepting a change.
      </p>
      <p>
        With AISaaS Console access, use{' '}
        <code>aisaaskit ai eval run --env sandbox --push --json</code> to publish
        scorecards and R2 JSON traces, and{' '}
        <code>
          aisaaskit ai eval harvest --session-file ./failed.jsonl --env sandbox
          --push --json
        </code>{' '}
        to promote PII- and secret-redacted failed sessions into the Golden Cases
        bank. Inspect scorecards (pass-rate deltas, Canary status, p50/p95 latency
        and direct R2 JSON traces), accept or reject harvested golden cases and
        export accepted NDJSON datasets directly from Console{' '}
        <code>/quality</code>.
      </p>

      <h2>Prepare the sandbox</h2>
      <p>
        Sign in to the Control Plane and configure Wrangler for the intended
        Cloudflare account. Check the sandbox domain in the project config. Review
        the resource preview before creating any D1 databases or R2 buckets. Apply
        required migrations, then commit the reviewed configuration.
      </p>
      <Code
        code={
          'aisaaskit login --env sandbox\naisaaskit project env provision --env sandbox --dry-run --json\naisaaskit project db migrate --env sandbox --dry-run --json'
        }
      />
      <p>
        Run the provisioning command without the dry-run flag before previewing
        migrations on a new database. Destructive migrations are blocked by A4
        guardrails unless an operator supplies <code>--approve-destructive</code>{' '}
        (and <code>--approval-token</code> in production). Run{' '}
        <code>aisaaskit project verify --json</code> and compare the AppGraph as
        shown in <a href="/docs">Quickstart</a>.
      </p>

      <h2>Plan, push and inspect</h2>
      <div className="art-frame doc-visual">
        <ResponsivePicture
          src="/img/loop-l1-repair.webp"
          webpSrc="/img/loop-l1-repair.webp"
          width={1280}
          height={720}
          alt="Isometric illustration of an automated QA probe routing a faulty module into a sandbox repair hood and double-gate verification arch"
        />
        <p className="art-caption">
          L1 QA &amp; self-repair loop · Walkthrough signal → isolated fix → sandbox
          verification → release evidence.
        </p>
      </div>
      <p>
        Run one command at a time. Stop on any failed gate. At the read prompt,
        paste the reviewed plan ID. A new build needs a new plan.
      </p>
      <Code code={deploy + '\n' + qa} />
      <p>
        Smoke checks inspect live HTTP, HTML, canonicals and FAQ JSON-LD parity (add{' '}
        <code>--sitemap</code> to cover every published URL in{' '}
        <code>sitemap.xml</code>, and run <code>aisaaskit qa mcp</code> to verify
        Hosted MCP Streamable HTTP JSON-RPC 2.0 endpoints). A Playwright
        walkthrough opens headless Chromium and checks page errors, Axe
        accessibility, layout and mobile overflow. Add{' '}
        <code>--journey tests/business.mjs</code> for project-specific interactions.
        Isolate QA traffic using <code>utm_source=qa</code> and the{' '}
        <code>X-AISaaS-QA: 1</code> header.
      </p>

      <h3 id="latest">Use the latest eligible plan</h3>
      <p>
        Pass <code>latest</code> to select the newest eligible plan for that
        environment. Use this alternate push only when it is still the plan you
        reviewed. For concurrent releases, pass the exact ID. Do not push twice.
      </p>
      <Code code="aisaaskit deploy push --env sandbox --plan latest --json" />

      <h2 id="control-plane">AISaaS Console, Workspaces &amp; dynamic AI routing</h2>
      <p>
        Manage your multi-site fleet in{' '}
        <a href="https://console.aisaaskit.app">console.aisaaskit.app</a> — a
        zero-downtime Vite + React 19 SPA Control Plane with multi-tenant Workspaces
        (auto personal default workspace as Owner, email invitations and
        20-permission RBAC × Project/Env Scope), dedicated <code>/ai</code> Model
        Gateways, Routing &amp; Capabilities Registry, <code>/quality</code> Agent
        Eval scorecards &amp; Golden Cases, and dynamic per-device OAuth CLI
        sessions (<code>aisaas_usr_...</code>). Update per-site primary/fallback
        routing, Skills/MCP servers and Sandbox pricing without redeploying your
        app. See <a href="/docs/growth">Growth &amp; evolution →</a> for the full
        experiment, distribution and L4 blind-replay workflow.
      </p>
      <Code
        label="Workspaces, Console & Dynamic AI governance"
        code={
          'aisaaskit workspace list --json\naisaaskit console status --json\naisaaskit ai gateways list --json\naisaaskit ai routing show --project my-app --env sandbox --json\naisaaskit ai capabilities show --project my-app --env sandbox --json\naisaaskit ai sandbox costs --project my-app --env production --json'
        }
      />
      <p>
        After sandbox acceptance, review the production routes and create a separate
        production plan. Supply an approved reference with{' '}
        <code>--approval-token</code> at push time. Verify the live release, check
        data freshness before diagnosing a change and log growth hypotheses under
        bounded observation windows.
      </p>
      <Code
        label="Growth Ops & LoopLogs"
        code={
          'aisaaskit growth sync status --env production --json\naisaaskit growth audit --env production --json\naisaaskit growth diagnose --project my-app --days 7 --env production --json\naisaaskit growth economics --project my-app --days 7 --env production --json\naisaaskit growth distribution list --project my-app --env production --json\naisaaskit ops inbox triage --env production --json'
        }
      />
      <p>
        Control Plane LoopLogs separate app QA and repair (L1), SDK, game and 3–5B
        vertical ML quality (L2), growth and conversion (L3), and workflow evolution
        (L4). For L4, change one variable, compare blind replays and require human
        approval before promotion.
      </p>

      <ComparisonTable
        id="eval-gates"
        heading="Pre-release verification gates"
        caption="Automated gates executed before any Cloudflare Workers release is promoted to production."
        columns={['Gate', 'CLI Command', 'Release guarantee']}
        rows={EVAL_GATES}
      />

      <FaqAccordion
        id="evals-faq"
        heading="Evals, Playwright QA & Release Gates FAQ"
        items={DOCS_EVALS_FAQ}
      />
    </DocsLayout>
  )
}
