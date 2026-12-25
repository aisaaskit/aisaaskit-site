export interface FaqItem {
  question: string
  answer: string
}
export interface ComparisonRow {
  metric: string
  version: string
  purpose: string
}
export interface RelatedLinkItem {
  href: string
  title: string
  description: string
}

export const version = '0.3.33'

export const packages: ComparisonRow[] = [
  [
    'aisaaskit',
    version,
    'Global CLI entry point for discovery, scaffolding, Hybrid Credits/GEO QA, Wiki and releases.',
  ],
  [
    'create-aisaaskit',
    version,
    'Project scaffolder invoked via npm create aisaaskit@latest.',
  ],
  [
    '@aisaaskit/cli',
    version,
    'Underlying scoped CLI package behind the aisaaskit command.',
  ],
  [
    '@aisaaskit/kit',
    version,
    'Portable runtime: Hybrid Credits Ledger, Stripe & Paddle commerce, lifecycle email, AI routing, Agent v2, MCP & SEO.',
  ],
  [
    '@aisaaskit/core',
    version,
    'Share schema types, CLI contracts and deterministic exit codes 0..9.',
  ],
  [
    '@aisaaskit/sandbox-runner',
    version,
    'Host the isolated HTTP shell execution and file service on a Linux machine.',
  ],
  [
    '@aisaaskit/extractors',
    '0.1.1',
    'Extract video, transcripts, social comments and web pages for structured AI analysis.',
  ],
].map(([metric, version, purpose]) => ({
  metric,
  version,
  purpose,
}))

export const links: RelatedLinkItem[] = [
  ['/docs', 'Quickstart', 'Equip a coding agent or run the CLI locally.'],
  [
    '/docs/workflows',
    'Agent workflows',
    'Seven prompt recipes, approval guardrails and all 14 skills.',
  ],
  ['/docs/cli', 'CLI reference', 'Inspect 18 services, Wiki, Vault, GEO matrix and exit codes 0..9.'],
  [
    '/docs/kit',
    'Kit runtime',
    'Hybrid Credits Ledger, Stripe & Paddle commerce, lifecycle email, AI routing, MCP and React 19 UI.',
  ],
  ['/docs/agent', 'Agents & sandbox', 'Stream runs, approve tools, hot-reload capabilities and bill compute.'],
  ['/docs/evals', 'Evals & delivery', 'Canary evals, Console scorecards, Golden Cases and releases.'],
  [
    '/docs/growth',
    'Growth & evolution',
    '4-layer FinOps, lifecycle email/outreach, Opportunity Wiki, 2026 GEO matrix and L1–L4 loops.',
  ],
  ['/packages', 'Packages', 'Browse npm modules and 14 coding-agent skills.'],
  ['/playground', 'Playground', 'Configure an agent in your browser.'],
  [
    '/pricing',
    'Pricing',
    'MIT open-core SDK ($0 forever), Console Cloud tiers, credit packs and blueprints.',
  ],
  [
    '/audit',
    'GEO Auditor',
    'Run a live 15-rule 2026 AI Search / GEO & Edge SSR readiness audit on any URL.',
  ],
].map(([href, title, description]) => ({ href, title, description }))

export const skills = [
  [
    'aisaaskit-site-discovery',
    'L1',
    'Validate demand, keywords, SERP competitors, pain points, domains and Opportunity Wiki entries before project init.',
  ],
  [
    'aisaaskit-dev',
    'L1',
    'Initialize, adopt, wire capabilities, enforce dual-line SDK governance, check AppGraph contracts and plan releases.',
  ],
  [
    'aisaaskit-app-walkthrough',
    'L1',
    'Run AppGraph-targeted (--affected-by latest) QA-isolated Playwright browser journeys and triage tickets.',
  ],
  [
    'aisaaskit-intake-triage',
    'L1',
    'Route Console, Feishu and CLI front-desk requests into direct data answers, clarifications or dispatched tickets.',
  ],
  [
    'aisaaskit-competitor-research',
    'L1',
    'Run read-only competitor teardowns across positioning, pricing/paywall, UX funnel, SEO/GEO visibility and counter-moves.',
  ],
  [
    'aisaaskit-topic-research',
    'L1',
    'Synthesize multi-source market, pricing, technical or policy research into comparison matrices and Go/No-Go briefs.',
  ],
  [
    'wf-saas-qa-repair',
    'L1',
    'Orchestrate Closed-Loop 1: single-site walkthrough, defect triage, isolated worktree repair, sandbox verify and governed release.',
  ],
  [
    'wf-sdk-cli-qa-repair',
    'L1',
    'Orchestrate Closed-Loop 2: @aisaaskit/core, @aisaaskit/kit, CLI, template and plugin contract audits with 4-gate canary rollout.',
  ],
  [
    'aisaaskit-ui-craft',
    'L2',
    'Enforce architectural UI archetypes, anti-AI-slop design discipline, bespoke WebP/OG asset generation and multimodal visual critique.',
  ],
  [
    'seo-geo-component-guard',
    'L2',
    'Enforce 15+ SSR SEO/GEO guards: first paint, canonical/hreflang, AnswerCard, FAQ JSON-LD parity and GSC/IndexNow signals.',
  ],
  [
    'aisaaskit-game-release',
    'L2',
    'Verify HTML5 portal and mini-game asset budgets, gameplay walkthroughs and ad hygiene (@aisaaskit/plugin-game).',
  ],
  [
    'aisaaskit-ml-loop',
    'L2',
    'Curate PII-redacted datasets, train and quantize 3–5B vertical models and run 4-tier canary routing (@aisaaskit/plugin-ml).',
  ],
  [
    'wf-saas-growth-conversion',
    'L3',
    'Orchestrate Closed-Loop 3: multi-site 8D growth audits, D1 non-QA funnel forensics, 4-layer unit economics and bounded experiments.',
  ],
  [
    'wf-meta-skill-workflow-evolve',
    'L4',
    'Orchestrate Closed-Loop 4: consume LoopLog × AppGraph telemetry, verify single-variable edits via blind replay and gate on A4 sign-off.',
  ],
] as const

export const faq: FaqItem[] = [
  {
    question: 'Do I need an API key to get started or audit an existing site?',
    answer:
      'No. Run npx aisaaskit qa seo --url https://your-app.com to audit any live Next.js, Lovable, Bolt or Cloudflare site in 10 seconds with zero install, or scaffold a local app, use the Playground builder and run scripted agent evals without a model key. Live LLM inference needs a configured gateway and credentials.',
  },
  {
    question: 'Can I use @aisaaskit/kit outside Cloudflare Workers?',
    answer:
      'Yes. Cloudflare Workers ($0–$5/mo baseline) is the first-class built-in deploy adapter today, while @aisaaskit/kit is built on portable Web-Standard Request/Response handlers and swappable adapters (Cloudflare D1, Node SQLite, PostgreSQL, MySQL, R2/S3 and KV/Redis). The entire core SDK, CLI and 14 coding-agent skills are MIT-licensed with zero lock-in.',
  },
  {
    question:
      'How does the Hybrid Credits Ledger (@aisaaskit/kit/credits) protect AI SaaS margins?',
    answer:
      'The D1-native @aisaaskit/kit/credits ledger runs two-phase atomic reserve/commit/release transactions with orphan reclamation, consumes expiring monthly subscription grants FIFO before permanent non-expiring top-up packs, caps initial 14-day refund-window spend via introCredits, claws back pro-rata refunds on webhooks, and enforces monotonic pricing-ladder anti-underpricing gates in aisaaskit project verify and aisaaskit qa billing.',
  },
  {
    question:
      'What payment, authentication and affiliate drivers ship in @aisaaskit/kit/commerce?',
    answer:
      'Managed @aisaaskit/kit/commerce and @aisaaskit/kit/billing support both Stripe and Paddle checkout, customer billing portals and idempotent webhooks, paired with Email Magic Link/OTP + Google OAuth sign-in (plus Better Auth, Clerk, Supabase and JWT bridges) and built-in ?via= affiliate attribution from landing visit through paid webhook conversion.',
  },
  {
    question:
      'Does AISaaS Kit include transactional & lifecycle email and GEO outreach tooling?',
    answer:
      'Yes. @aisaaskit/kit/email provides D1 subscriber capture, RFC 8058 one-click List-Unsubscribe-Post headers, CAN-SPAM compliant templates and 4 idempotent lifecycle drip sequences (welcome, activation_nudge, export_delivery, winback). From the CLI, aisaaskit mail, growth email and growth outreach automate Console Vault Gmail/Resend campaigns and AI-citation backlink outreach with daily send caps.',
  },
  {
    question: 'When do I need the sandbox runner, and can an agent deploy to production alone?',
    answer:
      'Use @aisaaskit/kit/sandbox (E2B Firecracker microVMs or Cloudflare Containers with lazySandbox, or Linux bubblewrap for local dev) only when an agent executes shell commands; file tools run directly on WorkspaceFS. Production push always requires a reviewed release plan and an explicit human --approval-token (--yes alone cannot authorize production).',
  },
  {
    question:
      'How do the Karpathy Opportunity Wiki and 2026 GEO Matrix work?',
    answer:
      'aisaaskit wiki (+ wiki eval) maintains a structured Karpathy LLM Opportunity Wiki with Train/Holdout benchmark evaluations for niche research and anti-duplication. For live apps, aisaaskit qa seo enforces 15+ static SSR/GEO guards, while growth keyword-expand, growth seo-matrix and growth geo-evolve combine Search Console, Bing, IndexNow and AI-search citation probes into automated growth work orders.',
  },
  {
    question:
      'How do I track 4-layer AI unit economics and conversion funnels in AISaaS Console?',
    answer:
      'Mount createTrackingRoutes from @aisaaskit/kit/tracking to ingest same-origin /e funnel events with automatic ?utm_source=qa and X-AISaaS-QA: 1 isolation, while LLM and sandbox runs emit usage records. AISaaS Console (console.aisaaskit.app) and aisaaskit growth economics unify LLM inference, sandbox compute, edge/distribution spend and Stripe/Paddle/ad revenue with negative-margin subscriber alerts.',
  },
]
