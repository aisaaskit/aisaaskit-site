import React, { useState } from 'react'
import { AnswerCard } from '../components/AnswerCard.js'
import { Code } from '../components/Code.js'
import { ComparisonTable } from '../components/ComparisonTable.js'
import { FaqAccordion } from '../components/FaqAccordion.js'
import { Layout } from '../components/Layout.js'
import { ResponsivePicture } from '../components/ResponsivePicture.js'
import { packages, skills, version, type FaqItem } from '../data/landing.js'

export const PACKAGES_FAQ: readonly FaqItem[] = [
  {
    question: 'What is the best TypeScript SDK package set for building AI SaaS on Cloudflare Workers?',
    answer:
      'Install @aisaaskit/kit and @aisaaskit/core in your Worker application for D1/R2/PostgreSQL/S3 adapters, Stripe, Paddle, Polar.sh & Creem commerce, Google & GitHub OAuth, Hybrid Credits FinOps, AI cost guardrails, RFC 8058 lifecycle email, Hosted MCP and SSR SEO/GEO helpers, paired with the global aisaaskit CLI for QA and deployments.',
  },
  {
    question: 'Are the AISaaS Kit npm packages and cloudflare-saas-starter-lite MIT licensed?',
    answer:
      'Yes. All ten core MIT packages — aisaaskit, create-aisaaskit, @aisaaskit/cli, @aisaaskit/kit, @aisaaskit/core, @aisaaskit/contracts, @aisaaskit/agent, @aisaaskit/sandbox-runner, @aisaaskit/plugin-patrol and @aisaaskit/extractors — plus all 14 pure aisaaskit-* L0–L2 skills and the companion https://github.com/aisaaskit/cloudflare-saas-starter-lite repository are MIT open-source with zero revenue share.',
  },
]

const AGENTS = [
  ['Codex', 'codex', '.codex/skills'],
  ['Claude Code', 'claude', '.claude/skills'],
  ['Cursor', 'cursor', '.cursor/skills'],
  ['OpenCode', '.opencode/skills', '.opencode/skills'],
] as const

export function PackagesPage() {
  const [agentTab, setAgentTab] = useState(0)

  return (
    <Layout>
      <div className="wrap inner packages">
        <div className="eyebrow">Ecosystem</div>
        <h1>Packages &amp; skills</h1>
        <p className="intro">
          Install the unified CLI on your development machine. Add portable
          Web-Standard runtime packages to your app (Cloudflare Workers deploy
          adapter built in; swappable SQL/S3/Redis adapters for Node and future
          targets) and install the optional sandbox runner on its own Linux host.
        </p>
        <AnswerCard
          id="packages-short-answer"
          variant="capsule"
          eyebrow={`Short answer · MIT TypeScript SDK v${version}`}
          heading="Modular TypeScript SDK & CLI for Cloudflare Workers AI SaaS"
          leadLabel="Short answer:"
          summary="AISaaS Kit publishes ten core MIT npm packages — aisaaskit (CLI), create-aisaaskit, @aisaaskit/cli, @aisaaskit/kit (Workers + D1/R2 runtime, Stripe/Paddle/Polar.sh/Creem commerce, Google & GitHub OAuth, Hybrid Credits, AI cost guardrails, RFC 8058 email & edge SEO), @aisaaskit/core (schema types), @aisaaskit/contracts (CLI/Console/LoopLog schemas & exit codes 0..9), @aisaaskit/agent (Protocol v2 agents, evals, sandboxes & Hosted MCP), @aisaaskit/sandbox-runner, @aisaaskit/plugin-patrol (BYO Patrol Runner daemon) and @aisaaskit/extractors — alongside github.com/aisaaskit/kit, the companion MIT starter cloudflare-saas-starter-lite and 14 pure aisaaskit-* L0–L2 coding-agent skills."
        />
        <p className="sources">
          Direct registry &amp; source links ·{' '}
          <a href="https://github.com/aisaaskit/kit">
            GitHub: aisaaskit/kit (MIT Monorepo) ↗
          </a>{' '}
          ·{' '}
          <a href="https://www.npmjs.com/package/aisaaskit">
            npm: aisaaskit ↗
          </a>{' '}
          ·{' '}
          <a href="https://www.npmjs.com/package/@aisaaskit/kit">
            npm: @aisaaskit/kit ↗
          </a>{' '}
          ·{' '}
          <a href="https://www.npmjs.com/package/@aisaaskit/core">
            npm: @aisaaskit/core ↗
          </a>{' '}
          ·{' '}
          <a href="https://github.com/aisaaskit/cloudflare-saas-starter-lite">
            GitHub: cloudflare-saas-starter-lite ↗
          </a>
        </p>
        <div className="art-frame home-visual">
          <ResponsivePicture
            src="/img/ecosystem-packages.webp"
            webpSrc="/img/ecosystem-packages.webp"
            width={1280}
            height={720}
            alt="Isometric illustration of modular AISaaS Kit npm packages wired together on a precision circuit grid"
          />
          <p className="art-caption">
            Published MIT npm modules &amp; 14 pure aisaaskit-* L0–L2 coding-agent
            skills
          </p>
        </div>
        <ComparisonTable
          heading="npm packages"
          caption="Versions documented here"
          columns={['Module', 'Version', 'Use it to']}
          rows={packages}
        />
        {packages.map(({ metric, version }) => (
          <Code
            key={metric}
            label={metric}
            code={
              metric === 'create-aisaaskit'
                ? 'npm create aisaaskit@latest my-app'
                : metric === 'aisaaskit'
                  ? 'npm i -g aisaaskit@' + version
                  : metric === '@aisaaskit/cli'
                    ? 'npm i -D @aisaaskit/cli@' + version
                    : 'npm i ' +
                      (metric === '@aisaaskit/sandbox-runner' ||
                      metric === '@aisaaskit/plugin-patrol'
                        ? '-g '
                        : '') +
                      metric +
                      '@' +
                      version
            }
          />
        ))}
        <section id="skills" data-switch="">
          <h2>Agent skills (14 pure aisaaskit-* · 3 layers)</h2>
          <p>
            Choose your coding environment to install all 14 canonical skills across{' '}
            <strong>L0 Entrypoints (2)</strong>,{' '}
            <strong>L1 Workflows &amp; Loops (7)</strong> and{' '}
            <strong>L2 Specialist Guards &amp; Extensions (5)</strong>. Run the
            preview first and check the destination before installing.
          </p>
          <div className="choices" role="group" aria-label="Coding environment">
            {AGENTS.map(([name], i) => (
              <button
                key={name}
                type="button"
                data-choice=""
                aria-pressed={agentTab === i}
                onClick={() => setAgentTab(i)}
              >
                {name}
              </button>
            ))}
          </div>
          {AGENTS.map(([, target, folder], i) => (
            <div key={target} data-panel="" hidden={agentTab !== i}>
              <Code
                label={folder}
                code={`aisaaskit skill install --agent ${target} --dry-run --json\naisaaskit skill install --agent ${target} --json`}
              />
            </div>
          ))}
          <p>
            Add <code>--global</code> to install into user-level agent directories
            (supports <code>claude</code>, <code>codex</code>, <code>cursor</code>,{' '}
            <code>antigravity</code>, <code>windsurf</code> or <code>all</code>),
            or add <code>--only aisaaskit-dev</code> to install one workflow. Generate
            read-only MCP client settings with{' '}
            <code>aisaaskit mcp config --client claude</code>. OpenCode uses its{' '}
            <a href="https://opencode.ai/docs/skills/">project skills directory</a>{' '}
            as a custom CLI target.
          </p>
        </section>
        <dl>
          {skills.map(([name, level, role]) => (
            <div key={name}>
              <dt>
                {name} ({level})
              </dt>
              <dd>{role}</dd>
            </div>
          ))}
        </dl>
        <FaqAccordion
          id="packages-faq"
          heading="Packages, TypeScript SDK & MIT Starter FAQ"
          items={PACKAGES_FAQ}
        />
        <a className="more" href="/docs">
          Set up your first project →
        </a>
      </div>
    </Layout>
  )
}
