import React from 'react'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { ResponsivePicture } from '../../components/ResponsivePicture.js'

const LOOPS = [
  {
    metric: 'App Delivery & QA',
    version: 'L1',
    purpose:
      'aisaas-site-discovery, aisaas-dev and aisaas-app-walkthrough: discover demand, scaffold portable apps, wire agents, diff AppGraph contracts and run isolated desktop/mobile walkthroughs.',
  },
  {
    metric: 'Quality, Games & ML',
    version: 'L2',
    purpose:
      'seo-geo-component-guard, aisaas-sdk-audit, aisaas-game-release and aisaas-ml-loop: enforce 15 SEO/GEO guards, audit SDK/CLI contracts, release HTML5/mini-games and run 3–5B vertical small-model canary routing.',
  },
  {
    metric: 'Growth & Distribution',
    version: 'L3',
    purpose:
      'aisaas-growth-ops and growth promote: check analytics freshness, run 8-dimension diagnosis with blind-spot disclosure, log single-variable changes, evaluate experiments and track distribution ROI.',
  },
  {
    metric: 'Meta-Evolution',
    version: 'L4',
    purpose:
      'aisaas-meta-evolution with Console LoopLogs & ai eval: diagnose recurring regressions, propose single-variable skill or workflow edits, verify via blind replay gates and promote only with human sign-off.',
  },
] as const

export function DocsGrowthPage() {
  return (
    <DocsLayout
      heading="Growth, distribution & L4 evolution"
      description="Diagnose multi-site funnels with blind-spot disclosure, run bounded experiments, attribute promotion channels and evolve workflows via blind replay."
      illustration={{
        src: '/img/closed-loop.webp',
        alt: 'Isometric illustration of a seven-node closed-loop data bus feeding telemetry back to a central control processor',
        caption:
          'L1–L4 feedback loops: production telemetry, experiments and blind replays continuously sharpen skills and routes.',
      }}
    >
      <AnswerCard
        id="growth-short-answer"
        variant="capsule"
        eyebrow="Short answer · Telemetry & GEO"
        heading="Track 4-layer AI unit economics, funnels and SEO/GEO"
        leadLabel="Short answer:"
        summary="AISaaS Console (console.aisaaskit.app) and aisaaskit growth combine same-origin /e conversion funnels (automatically excluding ?utm_source=qa and bot traffic) with 4-layer AI unit economics — LLM inference + per-second sandbox compute + edge storage/distribution spend vs. Paddle/Stripe/ad revenue — plus 15-rule SEO/GEO static audits (qa seo), Playwright browser walkthroughs and IndexNow submission."
      />
      <h2>1. Fleet audit, 8-dimension diagnosis &amp; 4-layer economics</h2>
      <p>
        Before reading metrics or proposing changes, verify Control Plane data
        freshness with <code>growth sync status</code>. Every diagnosis discloses
        missing sources (blind spots) instead of extrapolating silently, and
        excludes <code>?utm_source=qa</code> and <code>X-AISaaS-QA: 1</code>{' '}
        walkthrough traffic automatically.
      </p>
      <Code
        label="Audit & diagnose"
        code={`aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth breakdown --project my-app --by source --days 7 --env production --json
aisaaskit growth funnel --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit ai sandbox costs --project my-app --env production --json`}
      />
      <p>
        <code>growth economics</code> unifies four layers — LLM inference &amp;
        Sandbox compute cost (split separately in Console <code>/economics</code>),
        edge storage, distribution spend and realized SaaS or ad revenue — from{' '}
        <a href="https://console.aisaaskit.app">console.aisaaskit.app</a> (or from
        your local AI usage ledger with <code>--env local</code>).
      </p>

      <h2>2. Single-variable change log &amp; observation-window experiments</h2>
      <div className="art-frame doc-visual">
        <ResponsivePicture
          src="/img/loop-l3-growth.webp"
          webpSrc="/img/loop-l3-growth.webp"
          width={1280}
          height={720}
          alt="Isometric illustration of a telemetry funnel feeding a dual-chamber observation-window comparator above a four-tier unit economics block"
        />
        <p className="art-caption">
          L3 Growth loop · Single-variable hypothesis → bounded observation window →
          4-layer unit economics attribution.
        </p>
      </div>
      <p>
        Avoid shipping multiple unmeasured changes at once. Record each hypothesis
        with its Git commit and release lineage, bind it to a minimum sample size
        and observation window, and evaluate against native first-party conversion
        events before declaring a winner.
      </p>
      <Code
        label="Change log & experiments"
        code={`aisaaskit growth change log --project my-app --env production --summary "Clarify hero quickstart" --hypothesis "Clearer agent setup lifts first value rate" --expected-metric first_value_rate --json
aisaaskit growth experiment create --project my-app --env production --change-id chg-01 --name "Hero quickstart" --hypothesis "Higher tool starts" --primary-metric first_value_rate --window-days 14 --min-sample-size 200 --json
aisaaskit growth experiment evaluate --project my-app --env production --json
aisaaskit growth experiment stop --help`}
      />

      <h2 id="distribution">3. Promotion, distribution &amp; SEO/GEO/IndexNow</h2>
      <p>
        Track every launch post, directory listing, store submission, newsletter
        mention, GitHub PR or backlink in the Control Plane distribution ledger so
        traffic and revenue can be attributed back to specific campaigns and UTM
        tags. Use <code>growth distribution sync-prs</code> to reconcile live GitHub
        PR states (open, merged, closed) and blocking review comments back to
        Console.
      </p>
      <Code
        label="Distribution & promotion"
        code={`aisaaskit growth distribution add --project my-app --env production --channel directory --target-name "AI Tools Directory" --submitted-url https://my-app.example --status submitted --utm-campaign launch-v1 --json
aisaaskit growth distribution list --project my-app --env production --json
aisaaskit growth distribution sync-prs --project my-app --env production --json
aisaaskit growth promote kit --help
aisaaskit growth promote gap --help
aisaaskit growth promote radar --help
aisaaskit growth promote roi --help`}
      />
      <p>
        Close the organic and AI-search discovery loop after every content release:
        run <code>qa seo</code> to verify all 15 static SEO/GEO guards (SSR HTML
        first paint, canonical tags, FAQ JSON-LD parity, CLS{' '}
        <code>ResultSpacer</code>, native anchors and <code>llms.txt</code>{' '}
        visibility), inspect Search Console coverage with <code>growth seo</code>,
        and push updated URLs to Bing, ChatGPT Search and Yandex via IndexNow.
      </p>
      <Code
        label="SEO/GEO & IndexNow"
        code={`aisaaskit qa seo --json
aisaaskit growth seo --project my-app --env production --json
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/,https://my-app.example/docs --dry-run --json`}
      />

      <h2 id="evolution">4. L1 → L4 closed-loop self-evolution</h2>
      <div className="art-frame doc-visual">
        <ResponsivePicture
          src="/img/loop-l4-evolve.webp"
          webpSrc="/img/loop-l4-evolve.webp"
          width={1280}
          height={720}
          alt="Isometric illustration of archived logs feeding a dual-track blind-replay scanner and human key-lock promotion gate"
        />
        <p className="art-caption">
          L4 Meta-evolution · LoopLogs → single-variable proposal → blind replay
          gate → human sign-off into aisaas.lock.
        </p>
      </div>
      <p>
        Execution traces, eval scorecards, QA findings and growth verdicts stream
        into Control Plane LoopLogs. Four nested feedback loops turn production
        evidence into safer code, better models and sharper agent workflows without
        relaxing human approval boundaries.
      </p>
      <ComparisonTable
        id="loop-levels"
        heading="Four feedback loops (L1–L4)"
        caption="Each loop operates on verified telemetry and enforces explicit promotion gates."
        columns={['Loop', 'Level', 'Skills & closed-loop responsibility']}
        rows={LOOPS}
      />
      <Code
        label="L4 LoopLogs, operational memory & blind-replay comparison"
        code={`aisaaskit project logs --failures --env production --json
aisaaskit ops inbox triage --env production --json
aisaaskit ops memory search --help
aisaaskit ai eval run --env sandbox --push --json
aisaaskit ai eval compare --help
aisaaskit ai eval harvest --help`}
      />
      <p>
        In L4, an agent proposes a single-variable edit to a Skill, Workflow DAG or
        routing policy based on LoopLog regressions and operational memory, runs{' '}
        <code>ai eval run --push</code> and blind replay comparison (
        <code>ai eval compare</code>) against protected golden suites, and waits
        for explicit human authorization in Console before promoting to{' '}
        <code>aisaas.lock</code> or rolling back.
      </p>
    </DocsLayout>
  )
}
