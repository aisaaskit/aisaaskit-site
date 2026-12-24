import React, { useState } from 'react'
import { Code } from './Code.js'
import { ResponsivePicture } from './ResponsivePicture.js'

const LOOPS = [
  {
    id: 'l1',
    tab: 'L1 · Self-Repair QA',
    badge: 'L1 · Delivery & QA Loop',
    heading: 'Detect regressions, isolate repairs & re-verify in Chromium',
    summary:
      'Every change runs AppGraph-targeted browser walkthroughs with QA traffic isolation. Failures open structured tickets, repair in an isolated worktree, verify in sandbox and record evidence back into Control Plane LoopLogs.',
    image: '/img/loop-l1-repair.webp',
    alt: 'Isometric illustration of an optical probe routing a fractured microchip into a sandbox repair hood, swapping in a healthy cobalt-blue chip and passing through a double-gate verifier back onto the main bus',
    guardrail: 'Autonomous on sandbox · Human approval token required for production push',
    steps: [
      [
        '01 / Signal',
        'AppGraph diff narrows QA to impacted routes (--affected-by latest); headless Chromium catches layout overflow, 4xx/5xx or broken journeys.',
      ],
      [
        '02 / Triage',
        'Grouped runtime failures and screenshots attach to a structured ops ticket with exact repro steps.',
      ],
      [
        '03 / Repair & Gate',
        'Agent patches in an isolated branch, runs unit tests, static SEO/GEO checks and scripted canary evals.',
      ],
      [
        '04 / Feedback',
        'Verified sandbox walkthrough and duration/cost trace log into LoopLogs to prevent repeat regressions.',
      ],
    ],
    cmd: `aisaaskit qa walkthrough --env sandbox --browser --affected-by latest --json
aisaaskit project logs --failures --env sandbox --json
aisaaskit ops ticket list --env sandbox --json
aisaaskit deploy plan --env sandbox --json`,
  },
  {
    id: 'l3',
    tab: 'L3 · Growth Experiments',
    badge: 'L3 · Funnel & Economics Loop',
    heading: 'Diagnose 8 dimensions, ship single-variable tests & attribute ROI',
    summary:
      'Never ship blind changes. Verify analytics freshness first, disclose data blind spots, log one hypothesis tied to a release commit, hold a bounded observation window and measure real 4-layer unit economics.',
    image: '/img/loop-l3-growth.webp',
    alt: 'Isometric illustration of a telemetry funnel feeding a dual-chamber observation-window comparator above a four-tier unit economics block returning signals to a central control manifold',
    guardrail: 'QA-isolated first-party /e events · Bounded observation windows prevent confounding',
    steps: [
      [
        '01 / Diagnose',
        '8-dimension site diagnosis audits acquisition, activation, retention and 4-layer margin (LLM + Sandbox compute, edge, distribution, revenue) with blind-spot disclosure.',
      ],
      [
        '02 / Single-Variable Log',
        'Bind one concrete hypothesis, target metric and Git release lineage via growth change log.',
      ],
      [
        '03 / Bounded Window',
        'Evaluate against minimum sample size and observation days before declaring a winner or reverting.',
      ],
      [
        '04 / Distribution & IndexNow',
        'Attribute UTM launches and push updated URLs to Bing, ChatGPT Search and Yandex via IndexNow.',
      ],
    ],
    cmd: `aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit growth change log --project my-app --env production --summary "Tighten hero CTA" --hypothesis "Clearer first step lifts activation" --expected-metric first_value_rate --json
aisaaskit growth experiment evaluate --project my-app --env production --json`,
  },
  {
    id: 'l4',
    tab: 'L4 · Meta-Evolution',
    badge: 'L4 · Blind-Replay Evolution',
    heading: 'Turn production LoopLogs into sharper skills & routing policies',
    summary:
      'When recurring agent friction appears across L1–L3 LoopLogs, propose a single-variable edit to a Skill, Workflow DAG or model route, prove gains on protected blind replays and promote only after human sign-off.',
    image: '/img/loop-l4-evolve.webp',
    alt: 'Isometric illustration of archived log cartridges feeding a dual-track blind-replay scanner where an upgraded cobalt-blue skill chip passes a human key-lock gate back into the central rack',
    guardrail: 'Read-only protection zone · Blind replay gate + mandatory human sign-off (A4)',
    steps: [
      [
        '01 / Harvest Friction',
        'Aggregate failure categories, tool retries and cost spikes from L1–L3 LoopLogs across projects.',
      ],
      [
        '02 / Single-Variable Proposal',
        'Draft one scoped improvement to a Skill SOP, workflow step or fallback routing policy.',
      ],
      [
        '03 / Blind Replay Gate',
        'Replay candidate against held-out golden sessions and verify canary judges remain intact.',
      ],
      [
        '04 / Human Promote or Rollback',
        'Operator reviews diff and scorecard before promoting to aisaas.lock — or rolls back in one command.',
      ],
    ],
    cmd: `aisaaskit project logs --failures --env production --json
aisaaskit ops inbox triage --env production --json
aisaaskit ai eval run --env sandbox --push --json
aisaaskit ai eval compare --help`,
  },
] as const

export function LoopShowcase() {
  const [active, setActive] = useState(0)

  return (
    <div className="loop-showcase" data-switch="">
      <div className="loop-showcase-head">
        <div>
          <div className="eyebrow">Closed-loop optimization in action · L1 → L4</div>
          <h3>How every release compounds into the next</h3>
        </div>
        <div className="choices" role="group" aria-label="Closed-loop optimization layers">
          {LOOPS.map((loop, i) => (
            <button
              key={loop.id}
              type="button"
              data-choice=""
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              {loop.tab}
            </button>
          ))}
        </div>
      </div>

      {LOOPS.map((loop, i) => (
        <div key={loop.id} className="loop-panel" data-panel="" hidden={i !== active}>
          <div className="loop-panel-media">
            <div className="art-frame">
              <ResponsivePicture
                src={loop.image}
                webpSrc={loop.image}
                width={1280}
                height={720}
                alt={loop.alt}
              />
              <p className="art-caption">{loop.guardrail}</p>
            </div>
            <Code label="Closed-loop commands" code={loop.cmd} />
          </div>
          <div className="loop-panel-body">
            <span className="loop-badge">{loop.badge}</span>
            <h4>{loop.heading}</h4>
            <p>{loop.summary}</p>
            <ol className="loop-trace">
              {loop.steps.map(([label, desc]) => (
                <li key={label}>
                  <span className="trace-kicker">{label}</span>
                  <p>{desc}</p>
                </li>
              ))}
            </ol>
            <a className="more" href="/docs/growth#evolution">
              Read the full L1–L4 closed-loop specification →
            </a>
          </div>
        </div>
      ))}
    </div>
  )
}
