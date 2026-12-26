import React from 'react'
import { AnswerCard } from '../components/AnswerCard.js'
import { Code } from '../components/Code.js'
import { FaqAccordion } from '../components/FaqAccordion.js'
import { Layout } from '../components/Layout.js'
import { RelatedLinks } from '../components/RelatedLinks.js'
import { links, version, type FaqItem } from '../data/landing.js'

interface CloudTier {
  id: string
  name: string
  price: string
  period: string
  badge?: string
  featured?: boolean
  quota: string
  summary: string
  ctaLabel: string
  ctaHref: string
  features: readonly string[]
}

const CLOUD_TIERS: readonly CloudTier[] = [
  {
    id: 'hobby',
    name: 'Hobby',
    price: '$0',
    period: '/mo',
    quota: '2 apps · 50k events · 20 welcome cr',
    summary: 'For solo developers validating early AI tools on Cloudflare Workers.',
    ctaLabel: 'Start Free ↗',
    ctaHref: 'https://console.aisaaskit.app/access?tab=billing',
    features: [
      '2 connected apps & 50,000 QA-isolated /e events/mo',
      '20 welcome Patrol Credits (one-time, Rubric v5 SEO/GEO static patrols)',
      'Dynamic per-device OAuth CLI sessions (aisaas_usr_...)',
      'AppGraph contract diffs & plan-gated deploy ledger',
      'Unlimited local qa seo, qa billing, project verify, deploy & Playwright walkthroughs ($0 forever)',
    ],
  },
  {
    id: 'pro-indie',
    name: 'Pro Indie',
    price: '$29',
    period: '/mo',
    badge: 'Most Popular · Any Stack',
    featured: true,
    quota: '5 apps · 500k events · 250 Patrol cr/mo',
    summary:
      'Works on Next.js, Lovable, Bolt, Vercel or Cloudflare — scheduled Rubric v5 SEO/GEO patrols, 1P /e funnels, 4-layer AI FinOps & 250 Patrol Credits/mo.',
    ctaLabel: 'Start Pro Indie ↗',
    ctaHref: 'https://console.aisaaskit.app/access?tab=billing&plan=pro',
    features: [
      '5 connected apps/URLs & 500,000 QA-isolated /e funnel events/mo',
      '250 workspace-wide Patrol Credits/mo for scheduled Rubric v5 SEO/GEO static patrols & eval runs',
      '4-layer AI unit economics (LLM + sandbox + edge vs. realized Stripe/Paddle/Polar/Creem revenue) & negative-margin alerts',
      'Unlimited local Playwright walkthroughs via MIT CLI (Studio adds BYO Runner fleet dispatch)',
      'Console Encrypted Vault (console cred), Lifecycle Email & GEO Citation Outreach attribution',
      'Roadmap (Coming Soon): Managed Cloud Playwright patrols & 4-engine AI prompt citation tracking',
    ],
  },
  {
    id: 'studio-fleet',
    name: 'Studio Fleet',
    price: '$99',
    period: '/mo',
    quota: '25 apps · 2.5M events · 5 seats · 1,200 cr/mo',
    summary:
      'For AI product studios & agencies operating a multi-app portfolio with team RBAC, statistical experiments & BYO Patrol Runner ticket dispatch.',
    ctaLabel: 'Start Studio Fleet ↗',
    ctaHref: 'https://console.aisaaskit.app/access?tab=billing&plan=studio',
    features: [
      '25 connected apps, 2.5M events/mo & 5 team seats (20-permission RBAC)',
      '1,200 workspace-wide Patrol Credits/mo for fleet-wide Rubric v5 SEO/GEO patrols & canary evals',
      'BYO Runner (self-hosted @aisaaskit/plugin-patrol daemon for QA & repair ticket dispatch; Managed GitHub App PR workflow on roadmap)',
      'Statistical growth experiments (bounded observation windows & D1 funnel forensics)',
      'Karpathy Opportunity Radar (aisaaskit wiki + wiki eval) & automated 2026 GEO Matrix',
    ],
  },
] as const

const BLUEPRINTS = [
  [
    'Single Vertical Blueprint',
    '$149 · one-time (tax included)',
    'Pick any 1 full-source Cloudflare Workers + D1 + R2 vertical SaaS repo (Compliance Scanner, Video/Transcript + MCP, or Multi-Model Agent Workbench) pre-wired with Stripe/Paddle/Polar.sh/Creem, Hybrid Credits (14d introCredits) & passing Miniflare qa billing tests. Private GitHub access granted within 24h of checkout.',
  ],
  [
    'All-3 Blueprints Bundle (Save $148)',
    '$299 · one-time (tax included)',
    'Full access to all 3 production vertical repositories inside private github.com/aisaaskit/blueprints — Compliance Scanner + Video/Transcript MCP + Agent Workbench with lazySandbox & lifetime v0.3.x updates. Private GitHub access granted by our team within 24h of checkout.',
  ],
] as const

const MATRIX_COLUMNS = [
  'Hobby ($0/mo)',
  'Pro Indie ($29/mo)',
  'Studio Fleet ($99/mo)',
  'Enterprise ($399/mo)',
] as const

const MATRIX_ROWS = [
  [
    'MIT SDK, CLI & 14 Agent Skills',
    'Full access ($0 forever)',
    'Full access ($0 forever)',
    'Full access ($0 forever)',
    'Full access + self-hosted Console',
  ],
  [
    'Apps, seats & monthly /e events',
    '2 apps · 1 seat · 50k events',
    '5 apps/URLs · 1 seat · 500k events',
    '25 apps · 5 RBAC seats · 2.5M events',
    'Unlimited apps · Custom events & SSO',
  ],
  [
    'Included Patrol Credits',
    '20 welcome cr (one-time, Rubric v5 SEO/GEO static patrols)',
    '250 cr/mo (Rubric v5 SEO/GEO & evals)',
    '1,200 cr/mo (workspace-wide)',
    '5,000 cr/mo + custom runner pool',
  ],
  [
    '4-layer AI unit economics & FinOps',
    'Local CLI & basic usage totals',
    'Full 4-layer split + negative-margin alerts',
    'Cross-portfolio margin rollup & attribution',
    'Custom warehouse export & FinOps SLAs',
  ],
  [
    'Playwright QA & repair ticket dispatch',
    'Unlimited local CLI walkthroughs',
    'Scheduled Rubric v5 SEO/GEO patrols + unlimited local CLI Playwright (Cloud Playwright & 4-engine prompt tracking: Coming Soon)',
    'BYO Runner (self-hosted patrol daemon; Managed GitHub App PR workflow on roadmap)',
    'Dedicated fleet runners + custom SLAs',
  ],
  [
    'Experiments & L4 blind-replay evolution',
    'Manual change log',
    'Single-variable change log & email/outreach ROI',
    'Statistical observation-window experiments',
    'Full L4 blind-replay skill & routing governance',
  ],
] as const

export const PRICING_FAQ: readonly FaqItem[] = [
  {
    question: 'Is the AISaaS Kit SDK, CLI and 14-skill pack really $0 forever with zero lock-in?',
    answer:
      'Yes. @aisaaskit/core, @aisaaskit/kit (including Hybrid Credits Ledger, Stripe, Paddle, Polar.sh & Creem commerce, Email Magic Link/OTP + Google & GitHub OAuth, RFC 8058 lifecycle email, Agent Protocol v2, Hosted MCP and edge SEO/GEO), create-aisaaskit templates, @aisaaskit/plugin-patrol, @aisaaskit/extractors and all 14 pure aisaaskit-* skills across L0–L2 are MIT-licensed. Local CLI commands (qa seo, qa walkthrough --browser, qa billing, project verify and deploy) are free forever on your own Cloudflare account.',
  },
  {
    question: 'What cloud infrastructure bill do I pay Cloudflare directly?',
    answer:
      'Most early-stage AI SaaS apps run on the $0–$5/mo Cloudflare Workers Paid baseline using included D1 SQL, R2 object storage and KV allowances — compared to $45–$120+/mo for traditional Vercel Pro + Supabase Pro + external queue stacks. Optional E2B or Cloudflare Containers sandboxes use lazySandbox so pure-edge turns wake zero microVMs.',
  },
  {
    question: 'What is free forever in the local CLI vs. live today in Console Cloud?',
    answer:
      'Local CLI commands — qa seo, Playwright qa walkthrough --browser, Miniflare qa billing, project verify and deploy — are MIT open-source and free forever on your own machine or CI. Console Cloud tiers ($0 Hobby, $29 Pro Indie, $99 Studio Fleet) add managed 1P /e conversion funnels, the 4-layer AI cost ledger with negative-margin alerts, scheduled Rubric v5 SEO/GEO static patrols (250 Patrol Credits/mo on Pro Indie), and BYO Runner ticket dispatch on Studio Fleet. Managed Cloud Playwright patrols and 4-engine AI prompt citation tracking are on the roadmap (Coming Soon).',
  },
  {
    question: 'How do Patrol & Eval Credit Packs ($10 / 250 cr) work?',
    answer:
      'Patrol & Eval Credit Packs follow the exact Hybrid Credits standard shipped in @aisaaskit/kit/credits: monthly included tier allowances are consumed FIFO first, while purchased $10 / 250 cr packs never expire and fund on-demand bursts of Rubric v5 SEO/GEO static patrols, LLM-judged canary evals, Karpathy Opportunity Wiki benchmarks, and upcoming Managed Cloud Playwright & multi-engine prompt sweeps once launched.',
  },
  {
    question: 'What is included in Vertical Production Blueprints ($149–$299) and how are they delivered?',
    answer:
      `Blueprints are one-time, full-source production repositories built on @aisaaskit/kit v${version} for proven SaaS archetypes (Compliance Scanner, Video/Transcript Insight + MCP, Multi-Model Agent Workbench). Each ships pre-wired with Stripe/Paddle/Polar.sh/Creem checkout, Hybrid Credits (14-day introCredits + monotonic top-up packs), RFC 8058 lifecycle drips and passing Miniflare qa billing E2E suites. After Paddle checkout, our team grants your GitHub account access to the private Blueprint repository within 24 hours (or contact support@aisaaskit.app for team seats and invoices).`,
  },
]

export function PricingPage() {
  return (
    <Layout>
      <div className="wrap inner pricing-page">
        <div className="eyebrow">Open-Core &amp; Cloud Pricing · v{version}</div>
        <h1>MIT Open-Core SDK. Autonomous Growth Cloud.</h1>
        <p className="intro">
          Ship unlimited AI SaaS apps on your own $5/mo Cloudflare Workers account
          with our MIT-licensed SDK, local CLI (<code>qa seo</code>,{' '}
          <code>qa walkthrough --browser</code>, <code>project verify</code>,{' '}
          <code>deploy</code>) and 14 pure <code>aisaaskit-*</code> coding-agent
          skills (<strong>$0 forever, open-source developer toolkit</strong>).
          Connect <a href="https://console.aisaaskit.app">AISaaS Console Cloud</a>{' '}
          when you want 1P <code>/e</code> funnel attribution, a 4-layer AI cost
          ledger with negative-margin alerts, scheduled Rubric v5 SEO/GEO static
          patrols and BYO Runner fleet dispatch. Paid Console plans, credit packs,
          and Blueprints are operated by Convee and billed via{' '}
          <strong>Paddle.com</strong> as Merchant of Record with a{' '}
          <a href="/refunds">14-day refund policy</a>.
        </p>

        <section className="pricing-section pricing-tiers-first" aria-labelledby="cloud-tiers-heading">
          <div className="pricing-tiers-head">
            <div>
              <div className="eyebrow">Managed Control Plane · console.aisaaskit.app</div>
              <h2 id="cloud-tiers-heading">AISaaS Console Cloud Tiers</h2>
            </div>
            <a className="mit-strip-pill" href="#open-core-heading">
              <span>MIT SDK &amp; CLI</span> <strong>$0 forever</strong> · View included modules ↓
            </a>
          </div>

          <div className="pricing-grid pricing-grid-3">
            {CLOUD_TIERS.map((tier) => (
              <article
                key={tier.id}
                className={tier.featured ? 'tier-card featured' : 'tier-card'}
                aria-labelledby={`tier-${tier.id}`}
              >
                <div className="tier-top">
                  <div className="tier-name-row">
                    <h3 id={`tier-${tier.id}`}>{tier.name}</h3>
                    {tier.badge ? (
                      <span className="tier-badge">{tier.badge}</span>
                    ) : null}
                  </div>
                  <div className="tier-price">
                    <strong>{tier.price}</strong>
                    <span>{tier.period}</span>
                  </div>
                  <div className="tier-quota">{tier.quota}</div>
                  <p>{tier.summary}</p>
                </div>
                <ul className="tier-features">
                  {tier.features.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                </ul>
                <a
                  className={tier.featured ? 'button blue tier-cta' : 'button tier-cta'}
                  href={tier.ctaHref}
                >
                  {tier.ctaLabel}
                </a>
              </article>
            ))}
          </div>

          <aside className="enterprise-bar" aria-labelledby="enterprise-heading">
            <div>
              <div className="kicker">ENTERPRISE &amp; SELF-HOSTED · $399/MO</div>
              <h3 id="enterprise-heading">
                Unlimited apps &amp; seats, 5,000 Patrol credits/mo, Self-Hosted Control Plane &amp; L4 Governance
              </h3>
              <p>
                Deploy AISaaS Console inside your own Cloudflare account or VPC (Postgres + S3) with SSO, custom microVM fleet policies and SLA support.
              </p>
            </div>
            <div className="enterprise-bar-actions">
              <a
                className="button dark"
                href="https://console.aisaaskit.app/access?tab=billing&plan=enterprise"
              >
                Start Enterprise ↗
              </a>
              <a
                className="button"
                href="mailto:support@aisaaskit.app?subject=AISaaS%20Kit%20Enterprise"
              >
                Contact Engineering
              </a>
            </div>
          </aside>
        </section>

        <section className="open-core-card" aria-labelledby="open-core-heading">
          <div className="open-core-head">
            <div>
              <div className="kicker">MIT LICENSE · ZERO LOCK-IN · 0% REVENUE SHARE</div>
              <h2 id="open-core-heading">
                MIT Open-Core SDK, CLI &amp; 14 Pure Agent Skills
              </h2>
              <p>
                Everything required to scaffold, monetize, verify and deploy
                production AI SaaS apps on Cloudflare Workers, D1 and R2 (or
                Node.js, PostgreSQL, MySQL and S3).
              </p>
            </div>
            <div className="open-core-price">
              <strong>$0</strong>
              <span>forever · MIT open source</span>
              <div className="open-core-actions">
                <a className="button dark" href="/docs">
                  Quickstart <span>→</span>
                </a>
                <a className="button" href="https://github.com/aisaaskit/kit">
                  GitHub ↗
                </a>
              </div>
            </div>
          </div>
          <ul className="open-core-list">
            <li>
              <strong>Bring-Your-Own Billing SDK Wrappers &amp; Auth:</strong>{' '}
              TypeScript client/webhook helpers for developers&apos; own Stripe,
              Paddle, Polar.sh or Creem merchant accounts, Email Magic Link/OTP +
              Google &amp; GitHub OAuth, and <code>?via=</code> affiliate attribution.
            </li>
            <li>
              <strong>Hybrid Credits FinOps Ledger:</strong> D1-native 2-phase{' '}
              <code>reserve/commit/release</code>, FIFO expiring grants + permanent
              top-ups, 14-day <code>introCredits</code> &amp; anti-underpricing
              gates.
            </li>
            <li>
              <strong>Lifecycle Email Engine:</strong> RFC 8058 one-click
              unsubscribe, CAN-SPAM templates &amp; 4 idempotent drip sequences (
              <code>welcome</code>, <code>activation_nudge</code>,{' '}
              <code>export_delivery</code>, <code>winback</code>).
            </li>
            <li>
              <strong>15-Rule GEO SSR &amp; Local Playwright QA:</strong> Static SSR
              prerendering, <code>AnswerCard</code>, <code>FAQPage</code> JSON-LD
              parity, <code>qa seo</code>, <code>qa billing</code> &amp;{' '}
              <code>qa walkthrough --browser</code>.
            </li>
            <li>
              <strong>Agent Protocol v2 &amp; Hosted MCP:</strong> Resumable SSE,
              per-call tool approvals, E2B &amp; Cloudflare Containers{' '}
              <code>lazySandbox</code>, and Streamable HTTP <code>/mcp</code>.
            </li>
            <li>
              <strong>14 Pure Coding-Agent Skills (L0–L2):</strong> 2 L0
              entrypoints, 7 L1 workflows &amp; loops and 5 L2 specialist guards —
              100% pure <code>aisaaskit-*</code> for Claude Code, Codex, Cursor,
              Antigravity and Windsurf.
            </li>
          </ul>
          <Code
            label="Audit any live URL in 10s or scaffold locally — $0 forever"
            code={`npx aisaaskit qa seo --url https://your-app.com\nnpm create aisaaskit@latest my-app`}
          />
        </section>

        <AnswerCard
          id="pricing-short-answer"
          variant="capsule"
          eyebrow="Short answer · Transparent two-layer model"
          heading="What is free forever vs. managed in Console Cloud?"
          leadLabel="Short answer:"
          summary="100% of your app runtime and local CLI — @aisaaskit/core, @aisaaskit/kit (Stripe, Paddle, Polar.sh & Creem commerce, Google & GitHub OAuth, Hybrid Credits Ledger, RFC 8058 lifecycle email, Agent Protocol v2, Hosted MCP, edge SEO/GEO), create-aisaaskit templates, local qa seo / qa walkthrough --browser / project verify / deploy, @aisaaskit/plugin-patrol and all 14 pure aisaaskit-* L0–L2 skills — is MIT open-source ($0 forever) with zero vendor lock-in. Optional AISaaS Console Cloud plans start at $0/mo (Hobby), scale to $29/mo (Pro Indie: scheduled Rubric v5 SEO/GEO patrols, 1P /e funnels, 4-layer AI cost ledger & 250 Patrol Credits/mo; Managed Cloud Playwright & 4-engine prompt tracking on roadmap), $99/mo (Studio Fleet with 5-seat RBAC, BYO Runner self-hosted patrol daemon — Managed GitHub App PR workflow on roadmap — & Karpathy Opportunity Radar) and $399/mo (Enterprise / Self-Hosted), complemented by non-expiring Patrol & Eval Credit Packs ($10 / 250 cr) and Vertical Production Blueprints ($149–$299, private repo access granted within 24 hours)."
        />

        <section className="pricing-section" aria-labelledby="addons-heading">
          <div className="eyebrow">On-demand bursts &amp; turn-key starters</div>
          <h2 id="addons-heading">Non-Expiring Credit Packs &amp; Vertical Blueprints</h2>
          <div className="addons-grid">
            <article className="addon-card" aria-labelledby="credit-packs-heading">
              <div className="kicker">HYBRID CREDITS TOP-UP · NEVER EXPIRES</div>
              <h3 id="credit-packs-heading">Patrol &amp; Eval Credit Packs</h3>
              <div className="addon-price">
                <strong>$10</strong> <span>/ 250 credits · never expire</span>
              </div>
              <p>
                Need burst capacity without jumping tiers? Top-up packs follow our
                own Plan A Hybrid Credits architecture: monthly tier allowances are
                consumed FIFO first, and top-up credits remain permanently in your
                workspace ledger.
              </p>
              <ul>
                <li>On-demand Rubric v5 SEO/GEO static patrol bursts across connected URLs</li>
                <li>LLM-judged canary evaluation batches (<code>ai eval run --push</code>)</li>
                <li>Karpathy Opportunity Wiki Train/Holdout judge runs (<code>wiki eval</code>)</li>
                <li>Coming Soon (Roadmap): Managed Cloud Playwright &amp; 4-engine prompt sweeps</li>
              </ul>
              <a
                className="button"
                href="https://console.aisaaskit.app/access?tab=billing&buy=credit_pack_250"
              >
                Add Credit Pack in Console ↗
              </a>
            </article>

            <article className="addon-card" aria-labelledby="blueprints-heading">
              <div className="kicker">ONE-TIME LICENSE · FULL TYPESCRIPT SOURCE</div>
              <h3 id="blueprints-heading">Vertical Production Blueprints</h3>
              <div className="addon-price">
                <strong>$149–$299</strong> <span>/ blueprint · lifetime updates</span>
              </div>
              <p>
                Production-hardened vertical SaaS repositories pre-wired with
                Stripe, Paddle, Polar.sh &amp; Creem commerce, Google &amp; GitHub
                OAuth, Hybrid Credits (14-day <code>introCredits</code> +
                monotonic top-ups), RFC 8058 lifecycle drips, Hosted{' '}
                <code>/mcp</code> and passing Miniflare <code>qa billing</code> E2E
                suites:
              </p>
              <dl className="blueprint-list">
                {BLUEPRINTS.map(([title, price, desc]) => (
                  <div key={title}>
                    <dt>
                      {title} <span>({price})</span>
                    </dt>
                    <dd>{desc}</dd>
                  </div>
                ))}
              </dl>
              <div className="blueprint-cta-row">
                <a
                  className="button blue"
                  href="https://console.aisaaskit.app/access?tab=billing&buy=blueprint_bundle"
                >
                  Buy All-3 Bundle ($299) ↗
                </a>
                <a
                  className="button"
                  href="https://console.aisaaskit.app/access?tab=billing&buy=blueprint_single"
                >
                  Buy Single ($149) ↗
                </a>
              </div>
              <p className="blueprint-invoice-note">
                Billed via Paddle (tax included). Our team grants private GitHub
                repository access within 24 hours of purchase · Need an invoice,
                PO, or team seat?{' '}
                <a href="mailto:support@aisaaskit.app?subject=Vertical%20Production%20Blueprints">
                  support@aisaaskit.app
                </a>
              </p>
            </article>
          </div>
        </section>

        <section
          className="pricing-section compare"
          id="plan-comparison"
          aria-labelledby="plan-comparison-heading"
          data-geo-block="comparison-table"
        >
          <div className="eyebrow">Feature matrix</div>
          <h2 id="plan-comparison-heading">Compare Console Cloud Tiers</h2>
          <table>
            <caption>
              Side-by-side comparison of AISaaS Console Cloud tiers. All tiers run
              atop the MIT-licensed AISaaS Kit SDK, CLI and 14 pure aisaaskit-* skills.
            </caption>
            <thead>
              <tr>
                <th scope="col">Capability</th>
                {MATRIX_COLUMNS.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIX_ROWS.map(([cap, ...cells]) => (
                <tr key={cap}>
                  <th scope="row">{cap}</th>
                  {cells.map((cell, i) => (
                    <td key={MATRIX_COLUMNS[i]}>
                      <span aria-hidden="true">{MATRIX_COLUMNS[i]}</span>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="pricing-section">
          <FaqAccordion
            id="pricing-faq"
            heading="Pricing & Open-Core FAQ"
            items={PRICING_FAQ}
          />
        </div>

        <div className="pricing-section last">
          <RelatedLinks
            heading="Start shipping today"
            links={[links[0], links[7], links[8]]}
          />
        </div>
      </div>
    </Layout>
  )
}
