import React from 'react'
import { AnswerCard } from '../../components/AnswerCard.js'
import { Code } from '../../components/Code.js'
import { ComparisonTable } from '../../components/ComparisonTable.js'
import { DocsLayout } from '../../components/DocsLayout.js'
import { FaqAccordion } from '../../components/FaqAccordion.js'
import { ResponsivePicture } from '../../components/ResponsivePicture.js'
import type { ComparisonRow, FaqItem } from '../../data/landing.js'

const ECONOMICS_LAYERS: readonly ComparisonRow[] = [
  {
    metric: 'Layer 1 · LLM Inference',
    version: 'Per-turn tokens',
    purpose:
      'Tracks model, prompt/completion tokens and exact USD burn per tenant, feature and agent run via /ai gateway and usage records.',
  },
  {
    metric: 'Layer 2 · Sandbox Compute',
    version: 'Per-second microVM',
    purpose:
      'Maps E2B Firecracker and Cloudflare Containers bash_exec durations via sandboxUsageToCostRecord into usage-costs/batch.',
  },
  {
    metric: 'Layer 3 · Edge & Distribution',
    version: 'Infra + outreach',
    purpose:
      'Accounts for Cloudflare Workers, D1, R2 and paid/email distribution overhead against active workspace cohorts.',
  },
  {
    metric: 'Layer 4 · Net Revenue & Funnels',
    version: 'Commerce + /e',
    purpose:
      'Joins verified Stripe/Paddle/Polar.sh/Creem net payouts and ?via= affiliate fees with QA/bot-isolated same-origin /e conversion funnels.',
  },
]

export const DOCS_GROWTH_FAQ: readonly FaqItem[] = [
  {
    question:
      'How do I track AI unit economics and conversion funnels in a SaaS control plane?',
    answer:
      'Mount createTrackingRoutes from @aisaaskit/kit/tracking for same-origin /e and /api/events conversion funnels with automatic ?utm_source=qa, internal=1 and bot/headless UA isolation, and forward LLM inference, sandbox compute and Stripe/Paddle/Polar.sh/Creem net revenue into AISaaS Console (console.aisaaskit.app) or query aisaaskit growth economics --json for 4-layer gross-margin alerts.',
  },
  {
    question:
      'How does AISaaS Kit stop Playwright QA runs and crawlers from polluting conversion funnels?',
    answer:
      'Both client (@aisaaskit/kit/browser) and server (@aisaaskit/kit/tracking plus bot/headless UA detection) stamp ?utm_source=qa, ?internal=1, X-AISaaS-QA: 1, navigator.webdriver and search/AI crawler requests as internal or bot traffic so real human funnel conversion rates stay uncontaminated.',
  },
  {
    question: 'How do growth seo-matrix and growth geo-evolve improve AI search citations?',
    answer:
      'growth seo-matrix audits Google Search Console, Bing indexing, OpenSEO AI-search citation prompts and live HTTP SSR/JSON-LD rules in one matrix, while growth keyword-expand and growth geo-evolve queue deduplicated, non-cannibalizing GEO tickets and IndexNow pushes.',
  },
]

const LOOPS = [
  {
    metric: 'App Delivery & QA Repair',
    version: 'Loop 1 · L0 + L1',
    purpose:
      'aisaaskit-project-lifecycle, aisaaskit-site-discovery, aisaaskit-dev, aisaaskit-app-walkthrough, aisaaskit-intake-triage & aisaaskit-loop-qa: validate Wiki opportunities, ship apps, triage front-desk intake and run isolated browser repairs.',
  },
  {
    metric: 'SDK Audits & Specialist Guards',
    version: 'Loop 2 · L1 + L2',
    purpose:
      'aisaaskit-loop-sdk, aisaaskit-ui-craft, aisaaskit-seo-geo, aisaaskit-research, aisaaskit-game-release & aisaaskit-ml-loop: enforce SDK contracts, architectural UI polish, 15+ SSR SEO/GEO guards, dual-mode topic & competitor research, HTML5 game budgets and 3–5B vertical model canary routing.',
  },
  {
    metric: 'Growth, FinOps & Outreach',
    version: 'Loop 3 · L1',
    purpose:
      'aisaaskit-loop-growth with growth seo-matrix, keyword-expand, geo-evolve, email & outreach: run 8D diagnostics, 4-layer Hybrid Credits FinOps, RFC 8058 lifecycle drips, AI-citation outreach and confound-protected experiments.',
  },
  {
    metric: 'Platform Meta-Evolution',
    version: 'Loop 4 · L0',
    purpose:
      'aisaaskit-platform-evolve with aisaaskit meta next, Console LoopLogs & ai eval: diagnose recurring regressions, propose single-variable skill or workflow edits, verify via blind replay gates and promote only with A4 human sign-off.',
  },
] as const

export function DocsGrowthPage() {
  return (
    <DocsLayout
      heading="Growth, FinOps & L4 evolution"
      description="Govern 4-layer AI unit economics and Hybrid Credits margins, automate RFC 8058 lifecycle email & GEO outreach, mine the Karpathy Opportunity Wiki and evolve workflows via blind replay."
      illustration={{
        src: '/img/closed-loop.webp',
        alt: 'Isometric illustration of a seven-node closed-loop data bus feeding telemetry back to a central control processor',
        caption:
          'L1–L4 feedback loops: Hybrid Credits FinOps, 2026 GEO matrices, lifecycle drips and blind replays compound every release.',
      }}
    >
      <AnswerCard
        id="growth-short-answer"
        variant="capsule"
        eyebrow="Short answer · FinOps, Lifecycle & 2026 GEO"
        heading="Unify 4-layer AI unit economics, lifecycle email and 2026 GEO"
        leadLabel="Short answer:"
        summary="AISaaS Console (console.aisaaskit.app) and aisaaskit growth combine QA-isolated /e conversion funnels with 4-layer AI unit economics and Hybrid Credits FinOps (@aisaaskit/kit/credits 2-phase reserve/commit/release, 14-day introCredits & anti-underpricing gates), multi-driver Stripe, Paddle, Polar.sh & Creem + ?via= affiliate attribution, RFC 8058 lifecycle email & AI-citation outreach (@aisaaskit/kit/email, aisaaskit mail, growth email/outreach), plus the Karpathy Opportunity Wiki (wiki + wiki eval) and 2026 GEO Matrix (keyword-expand, seo-matrix, geo-evolve)."
      />
      <h2>1. Fleet audit, 8D diagnosis &amp; Hybrid Credits FinOps</h2>
      <p>
        Before reading metrics or proposing experiments, verify Control Plane data
        freshness with <code>growth sync status</code>. Every diagnosis discloses
        missing sources (blind spots) instead of extrapolating silently, and
        automatically excludes <code>?utm_source=qa</code> and{' '}
        <code>X-AISaaS-QA: 1</code> walkthrough sessions.
      </p>
      <Code
        label="Audit, 4-layer unit economics & billing gates"
        code={`aisaaskit growth sync status --env production --json
aisaaskit growth audit --env production --json
aisaaskit growth diagnose --project my-app --days 7 --env production --json
aisaaskit growth funnel --project my-app --days 7 --env production --json
aisaaskit growth economics --project my-app --days 7 --env production --json
aisaaskit ai sandbox costs --project my-app --env production --json
aisaaskit qa billing --dir . --json
aisaaskit qa pricing-parity --project my-app --json`}
      />
      <p>
        <code>growth economics</code> unifies four cost and revenue layers — LLM
        inference, per-second sandbox compute, edge storage/distribution spend, and
        realized Stripe, Paddle (including <code>?via=</code> affiliate attribution)
        or ad revenue. Paired with <code>@aisaaskit/kit/credits</code> (FIFO
        expiring subscription grants + permanent top-up packs, 14-day refund-window{' '}
        <code>introCredits</code> and <code>credits-governance</code> monotonic
        pricing-ladder gates), Console alerts operators immediately if any plan or
        heavy subscriber slips toward negative gross margin.
      </p>
      <ComparisonTable
        id="unit-economics-layers"
        heading="4-layer AI unit economics & conversion funnel model"
        caption="How AISaaS Console attributes LLM, sandbox, edge and Stripe/Paddle/Polar.sh/Creem revenue alongside QA-isolated /e funnels."
        columns={['Cost / Revenue Layer', 'Granularity', 'Control Plane attribution']}
        rows={ECONOMICS_LAYERS}
      />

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
        Avoid shipping multiple confounded edits at once. Record each hypothesis
        with its Git commit and release lineage, bind it to a minimum sample size
        and observation window, and evaluate against native first-party conversion
        events before declaring a winner.
      </p>
      <Code
        label="Change log & experiments"
        code={`aisaaskit growth change log --project my-app --env production --summary "Add 10s GEO audit wedge" --hypothesis "Interactive URL audit lifts first_value_rate" --expected-metric first_value_rate --json
aisaaskit growth experiment create --project my-app --env production --change-id chg-01 --name "10s GEO wedge" --hypothesis "Higher tool starts" --primary-metric first_value_rate --window-days 14 --min-sample-size 200 --json
aisaaskit growth experiment evaluate --project my-app --env production --json`}
      />

      <h2 id="distribution">
        3. Lifecycle Email Engine, GEO Outreach &amp; Encrypted Vault
      </h2>
      <p>
        Combine in-app <code>@aisaaskit/kit/email</code> (RFC 8058 one-click
        unsubscribe headers, CAN-SPAM templates and 4 idempotent drip sequences:{' '}
        <code>welcome</code>, <code>activation_nudge</code>,{' '}
        <code>export_delivery</code>, <code>winback</code>) with Console Encrypted
        Vault Gmail/Resend automation (<code>aisaaskit mail</code>,{' '}
        <code>growth email</code>, <code>growth outreach</code> and{' '}
        <code>console cred</code>) to activate signups and earn authoritative AI
        search citations without exposing plaintext API keys to agent shells.
      </p>
      <Code
        label="Lifecycle email, AI-citation outreach & Encrypted Vault"
        code={`aisaaskit growth email subscribers --project my-app --json
aisaaskit growth email templates --kind activation_nudge --project my-app --name MyApp --url https://my-app.example --json
aisaaskit growth email campaign --project my-app --kind welcome --to user@example.com --dry-run --json
aisaaskit growth outreach targets --project my-app --env production --json
aisaaskit growth outreach draft --project my-app --angle geo_citation --target-url https://directory.example --json
aisaaskit growth outreach status --project my-app --sync-replies --json
aisaaskit mail profile --json
aisaaskit console cred list --env production --json
aisaaskit growth distribution sync-prs --project my-app --env production --json`}
      />

      <h2 id="geo-matrix">
        4. Karpathy Opportunity Wiki &amp; 2026 GEO Matrix
      </h2>
      <p>
        Compound organic and answer-engine acquisition across ChatGPT, Claude,
        Perplexity and Google AI Overviews: curate market intelligence in the
        Karpathy Opportunity Wiki (<code>aisaaskit wiki</code> +{' '}
        <code>wiki eval</code> Train/Holdout benchmarks), expand non-cannibalizing
        intents with <code>growth keyword-expand</code>, audit live SSR/schema/crawler
        posture via <code>qa seo</code> and <code>growth seo-matrix</code>, push
        IndexNow updates and auto-queue deduplicated GEO work orders via{' '}
        <code>growth geo-evolve</code>.
      </p>
      <Code
        label="Opportunity Wiki & 2026 GEO Matrix"
        code={`aisaaskit wiki query "ai compliance scanner" --json
aisaaskit wiki lint --json
aisaaskit wiki eval run --split all --json
npx aisaaskit qa seo --url https://my-app.example
aisaaskit growth keyword-expand --project my-app --env production --with-volume --budget-cap-usd 0.50 --json
aisaaskit growth seo-matrix --project my-app --env production --json
aisaaskit growth geo-evolve --project my-app --env production --dry-run --json
aisaaskit growth indexnow --project my-app --env production --urls https://my-app.example/ --dry-run --json`}
      />

      <h2 id="evolution">5. L1 → L4 closed-loop self-evolution</h2>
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
          gate → A4 human sign-off into aisaas.lock.
        </p>
      </div>
      <p>
        Execution traces, eval scorecards, QA findings and growth verdicts stream
        into Control Plane LoopLogs. Four nested feedback loops powered by 14 pure{' '}
        <code>aisaaskit-*</code> skills (across L0 Entrypoints, L1 Workflows &amp;
        Loops and L2 Specialist Guards) turn production evidence into safer code,
        healthier margins and sharper agent workflows without relaxing human
        approval boundaries.
      </p>
      <ComparisonTable
        id="loop-levels"
        heading="Four feedback loops across 14 L0–L2 skills"
        caption="Each loop operates on verified telemetry and enforces explicit promotion gates across all 14 pure aisaaskit-* skills."
        columns={['Loop', 'Layer', 'Skills & closed-loop responsibility']}
        rows={LOOPS}
      />
      <Code
        label="L4 LoopLogs, operational memory & blind-replay comparison"
        code={`aisaaskit meta next --json
aisaaskit project logs --failures --env production --json
aisaaskit ops inbox triage --env production --json
aisaaskit ops memory search --help
aisaaskit ai eval run --env sandbox --push --json
aisaaskit ai eval compare --help
aisaaskit ai eval harvest --help`}
      />

      <FaqAccordion
        id="growth-faq"
        heading="AI Unit Economics, Funnels & GEO Growth FAQ"
        items={DOCS_GROWTH_FAQ}
      />
    </DocsLayout>
  )
}
