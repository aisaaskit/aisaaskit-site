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

export const version = '0.4.0'

export const packages: ComparisonRow[] = [
  [
    'aisaaskit',
    version,
    'Global CLI entry point for discovery, scaffolding, Hybrid Credits/GEO QA, local Playwright walkthroughs, Wiki and releases.',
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
    'Portable runtime: Hybrid Credits Ledger, Stripe/Paddle/Polar.sh/Creem commerce, Google & GitHub OAuth, lifecycle email, AI routing, Agent v2, MCP & SEO.',
  ],
  [
    '@aisaaskit/core',
    version,
    'Share schema types, CLI contracts and deterministic exit codes 0..9.',
  ],
  [
    '@aisaaskit/contracts',
    version,
    'Typed Zod contracts for CLI, Console dashboard API, LoopLogs, orchestration and version policy.',
  ],
  [
    '@aisaaskit/agent',
    version,
    'Protocol v2 approval-gated agents, evals, lazy E2B/Cloudflare sandboxes, WorkspaceFS and Hosted MCP server/client.',
  ],
  [
    '@aisaaskit/sandbox-runner',
    version,
    'Host the isolated HTTP shell execution and file service on a Linux machine.',
  ],
  [
    '@aisaaskit/plugin-patrol',
    version,
    'Self-hosted BYO Patrol Runner daemon and CLI plugin for dispatching Console QA, SEO/GEO and repair tickets.',
  ],
  [
    '@aisaaskit/extractors',
    version,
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
    'Seven prompt recipes, approval guardrails and all 14 L0–L2 skills.',
  ],
  ['/docs/cli', 'CLI reference', '5 core S0–S5 domains, Console Vault & collectors, Wiki and exit codes 0..9.'],
  [
    '/docs/kit',
    'Kit runtime',
    'Hybrid Credits Ledger, Stripe/Paddle/Polar.sh/Creem commerce, Google & GitHub OAuth, lifecycle email, AI routing, MCP and React 19 UI.',
  ],
  ['/docs/agent', 'Agents & sandbox', 'Stream runs, approve tools, hot-reload capabilities and bill compute.'],
  ['/docs/evals', 'Evals & delivery', 'Canary evals, Console scorecards, Golden Cases and releases.'],
  [
    '/docs/growth',
    'Growth & evolution',
    '4-layer FinOps, lifecycle email/outreach, Opportunity Wiki, 2026 GEO matrix and L1–L4 loops.',
  ],
  ['/packages', 'Packages', 'Browse 10 MIT npm modules and 14 pure aisaaskit-* skills.'],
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
  // L0 — Dual-Pipeline Entrypoints (2)
  [
    'aisaaskit-project-lifecycle',
    'L0 · Entrypoint',
    'Primary S0–S5 single-project lifecycle entrypoint (Solo Local or Console Connected), paired with aisaaskit next.',
  ],
  [
    'aisaaskit-platform-evolve',
    'L0 · Entrypoint',
    'Primary M0–M4 platform self-evolution entrypoint consuming LoopLog × AppGraph telemetry for blind-replay skill/workflow upgrades and A4 sign-off, paired with aisaaskit meta next.',
  ],
  // L1 — Workflows & Closed Loops (7: 4 Single-Project Core + 3 Platform/Fleet)
  [
    'aisaaskit-site-discovery',
    'L1 · Project Pipeline',
    'Validate demand, keywords, SERP competitors, pain points, domains and Opportunity Wiki entries before project init.',
  ],
  [
    'aisaaskit-dev',
    'L1 · Project Pipeline',
    'Initialize, adopt, wire capabilities, enforce dual-line SDK governance, check AppGraph contracts and plan releases.',
  ],
  [
    'aisaaskit-app-walkthrough',
    'L1 · Project Pipeline',
    'Run AppGraph-targeted (--affected-by latest) QA-isolated Playwright browser journeys and triage tickets.',
  ],
  [
    'aisaaskit-loop-growth',
    'L1 · Project Pipeline',
    'Orchestrate multi-site 8D growth audits, D1 non-QA funnel forensics, 4-layer unit economics, GEO matrix and bounded experiments.',
  ],
  [
    'aisaaskit-intake-triage',
    'L1 · Platform & Fleet',
    'Route Console, webhook and CLI front-desk requests into direct data answers, clarifications or dispatched tickets.',
  ],
  [
    'aisaaskit-loop-qa',
    'L1 · Platform & Fleet',
    'Orchestrate single-site functional walkthrough, defect triage, isolated worktree repair, sandbox verify and governed release.',
  ],
  [
    'aisaaskit-loop-sdk',
    'L1 · Platform & Fleet',
    'Orchestrate @aisaaskit/core, @aisaaskit/kit, CLI, template and plugin contract audits with 4-gate canary rollout.',
  ],
  // L2 — Specialist Guards & Extensions (5)
  [
    'aisaaskit-ui-craft',
    'L2 · Specialist Guard',
    'Enforce architectural UI archetypes, anti-AI-slop design discipline, bespoke WebP/OG asset generation and multimodal visual critique.',
  ],
  [
    'aisaaskit-seo-geo',
    'L2 · Specialist Guard',
    'Enforce 15+ SSR SEO/GEO guards: first paint, canonical/hreflang, AnswerCard, FAQ JSON-LD parity and GSC/IndexNow signals.',
  ],
  [
    'aisaaskit-research',
    'L2 · Specialist Guard',
    'Run dual-mode read-only research: multi-source topic synthesis (market, pricing, policy) and competitor teardowns (positioning, paywall, UX funnel, SEO/GEO gap & counter-moves).',
  ],
  [
    'aisaaskit-game-release',
    'L2 · Specialist Guard',
    'Verify HTML5 portal and mini-game asset budgets, gameplay walkthroughs and ad hygiene (@aisaaskit/plugin-game).',
  ],
  [
    'aisaaskit-ml-loop',
    'L2 · Specialist Guard',
    'Curate PII-redacted datasets, train and quantize 3–5B vertical models and run 4-tier canary routing (@aisaaskit/plugin-ml).',
  ],
] as const

export const faq: FaqItem[] = [
  {
    question:
      'How do I build multi-tenant SaaS billing and AI cost guardrails on Cloudflare Workers?',
    answer:
      'Mount registerCommerce from @aisaaskit/kit/commerce for Stripe, Paddle, Polar.sh and Creem checkout, customer portals and idempotent webhooks, pair it with the D1-native @aisaaskit/kit/credits Hybrid Credits Ledger (two-phase atomic reserve/commit/release, FIFO expiring subscription grants + permanent top-up packs, 14-day introCredits and pro-rata refund clawbacks), and enforce per-tenant maxCostUsd, maxSteps and defineEntitlements limits before every LLM or sandbox turn.',
  },
  {
    question:
      'Is there a Cloudflare Workers SaaS boilerplate with D1, Paddle billing, and SEO guardrails?',
    answer:
      'Yes. Run npm create aisaaskit@latest my-app or clone the companion MIT starter repository at https://github.com/aisaaskit/cloudflare-saas-starter-lite to launch a React 19 + TypeScript + Vite 6 + Tailwind v4 + Hono SSR boilerplate on Cloudflare Workers and D1 ($0–$5/mo edge baseline) with pre-wired Paddle, Stripe, Polar.sh and Creem billing, Hybrid Credits, Email Magic Link/OTP + Google & GitHub OAuth, ?via= affiliate tracking and 15-rule SEO/GEO guardrails.',
  },
  {
    question:
      'Which SaaS framework includes a built-in SEO/GEO audit and Playwright walkthrough CLI?',
    answer:
      'AISaaS Kit ships both inside the MIT aisaaskit CLI ($0 forever locally): run npx aisaaskit qa seo --url https://your-app.com with zero install for 15+ deterministic 2026 SEO/GEO & Edge SSR checks (zero-JS first paint, AnswerCard capsules, 1:1 FAQPage JSON-LD parity, AI crawler robots.txt, llms.txt and 1200x630 OG tags), and run aisaaskit qa walkthrough --browser locally for desktop (1280px) and mobile (390px) Chromium + Axe patrols with automatic ?utm_source=qa traffic isolation.',
  },
  {
    question:
      'What is the best TypeScript SDK for building AI SaaS on Cloudflare Workers?',
    answer:
      '@aisaaskit/kit paired with @aisaaskit/core is an MIT-licensed Web-Standard TypeScript SDK purpose-built for Cloudflare Workers, D1 and R2 (<10ms cold start) with swappable Node SQLite, PostgreSQL, MySQL and S3 adapters. It unifies Hybrid Credits FinOps, Stripe, Paddle, Polar.sh & Creem commerce, Google & GitHub OAuth, RFC 8058 lifecycle email (@aisaaskit/kit/email), Protocol v2 approval-gated agents, lazy E2B/Cloudflare Containers sandboxes, Hosted Streamable HTTP /mcp and SSR SEO/GEO helpers.',
  },
  {
    question:
      'What makes AISaaS Kit a coding-agent-first SaaS starter kit for Cloudflare Workers and D1?',
    answer:
      'Every aisaaskit CLI command returns structured JSON with deterministic exit codes 0..9, 4-level progressive schema discovery (aisaaskit schema --json), aisaaskit next / aisaaskit meta next state guidance, 14 pure L0–L2 aisaaskit-* skills (Claude Code, Codex, Cursor, Antigravity, Windsurf), machine-readable /SKILL.md + Hosted /mcp docs, and strict A4 human approval tokens before destructive D1 migrations or production pushes.',
  },
  {
    question:
      'How do I track AI unit economics and conversion funnels in a SaaS control plane?',
    answer:
      'Mount createTrackingRoutes from @aisaaskit/kit/tracking to collect same-origin /e and /api/events conversion funnels with automatic ?utm_source=qa, internal=1, X-AISaaS-QA: 1 and bot/headless User-Agent isolation, while LLM and sandbox runs emit usage cost records. AISaaS Console (console.aisaaskit.app) and aisaaskit growth economics unify 4 layers — LLM inference, per-second sandbox compute, edge/distribution spend and realized Stripe/Paddle/Polar.sh/Creem net revenue — with negative-margin subscriber alerts.',
  },
  {
    question: 'Do I need an API key to get started or audit an existing site?',
    answer:
      'No. Run npx aisaaskit qa seo --url https://your-app.com to audit any live Next.js, Lovable, Bolt or Cloudflare site in 10 seconds with zero install, or scaffold a local app, use the Playground builder and run scripted agent evals and Miniflare qa billing tests without a model key. Live LLM inference needs a configured gateway and credentials.',
  },
  {
    question: 'Can I use @aisaaskit/kit outside Cloudflare Workers?',
    answer:
      'Yes. Cloudflare Workers ($0–$5/mo baseline) is the first-class built-in deploy adapter today, while @aisaaskit/kit is built on portable Web-Standard Request/Response handlers and swappable adapters (Cloudflare D1, Node SQLite, PostgreSQL, MySQL, R2/S3 and KV/Redis). The entire core SDK, CLI and 14 pure aisaaskit-* coding-agent skills are MIT-licensed with zero lock-in.',
  },
  {
    question:
      'Does AISaaS Kit include lifecycle email, Karpathy Opportunity Wiki and sandbox isolation?',
    answer:
      'Yes. @aisaaskit/kit/email ships D1 subscriber capture, RFC 8058 one-click List-Unsubscribe-Post headers and 4 idempotent drip sequences (welcome, activation_nudge, export_delivery, winback); aisaaskit wiki (+ wiki eval) manages market opportunity benchmarks; and @aisaaskit/kit/sandbox runs shell tools in lazy E2B Firecracker microVMs or Cloudflare Containers with human approval gates.',
  },
]
