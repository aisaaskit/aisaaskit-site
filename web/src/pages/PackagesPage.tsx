import React, { useState } from 'react'
import { Code } from '../components/Code.js'
import { ComparisonTable } from '../components/ComparisonTable.js'
import { Layout } from '../components/Layout.js'
import { ResponsivePicture } from '../components/ResponsivePicture.js'
import { packages, skills } from '../data/landing.js'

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
        <div className="art-frame home-visual">
          <ResponsivePicture
            src="/img/ecosystem-packages.webp"
            webpSrc="/img/ecosystem-packages.webp"
            width={1280}
            height={720}
            alt="Isometric illustration of seven modular AISaaS Kit npm packages wired together on a precision circuit grid"
          />
          <p className="art-caption">
            Seven published npm modules &amp; 14 official L1–L4 coding-agent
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
                      (metric === '@aisaaskit/sandbox-runner' ? '-g ' : '') +
                      metric +
                      '@' +
                      version
            }
          />
        ))}
        <section id="skills" data-switch="">
          <h2>Agent skills</h2>
          <p>
            Choose your coding environment. Run the preview first and check the
            destination before installing the bundled skills.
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
        <a className="more" href="/docs">
          Set up your first project →
        </a>
      </div>
    </Layout>
  )
}
