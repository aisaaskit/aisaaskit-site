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

export const version = '0.3.21'

export const packages: ComparisonRow[] = [
  [
    'aisaaskit',
    version,
    'Global CLI entry point for scaffolding, contracts, QA and releases.',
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
    'Compose AI routing, agent sessions, hosted MCP, storage, identity and billing.',
  ],
  [
    '@aisaaskit/core',
    version,
    'Share schema types, CLI contracts and exit codes.',
  ],
  [
    '@aisaaskit/sandbox-runner',
    version,
    'Host the HTTP execution and file service on a Linux machine.',
  ],
  [
    '@aisaaskit/extractors',
    '0.1.0',
    'Extract video, transcripts, comments and web pages for analysis.',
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
    'Seven prompt recipes, approval guardrails and all 9 skills.',
  ],
  ['/docs/cli', 'CLI reference', 'Inspect commands and handle failures.'],
  [
    '/docs/kit',
    'Kit runtime',
    'Portable SQL, storage, AI, Hosted MCP, tracking, managed modules and React 19 UI.',
  ],
  ['/docs/agent', 'Agents & sandbox', 'Stream runs, approve tools, hot-reload capabilities and bill compute.'],
  ['/docs/evals', 'Evals & delivery', 'Canary evals, Console scorecards, Golden Cases and releases.'],
  [
    '/docs/growth',
    'Growth & evolution',
    '8D diagnosis, experiments, distribution, SEO/IndexNow and L1–L4 loops.',
  ],
  ['/packages', 'Packages', 'Browse npm modules and coding skills.'],
  ['/playground', 'Playground', 'Configure an agent in your browser.'],
].map(([href, title, description]) => ({ href, title, description }))

export const skills = [
  [
    'aisaas-site-discovery',
    'L1',
    'Validate demand, keywords, SERP competitors, pain points and domains before project init.',
  ],
  [
    'aisaas-dev',
    'L1',
    'Initialize, adopt, wire capabilities, enforce SDK version policy, check AppGraph contracts and plan releases.',
  ],
  [
    'aisaas-app-walkthrough',
    'L1',
    'Run AppGraph-targeted (--affected-by latest) QA-isolated browser journeys and triage tickets.',
  ],
  [
    'aisaas-sdk-audit',
    'L2',
    'Audit CLI schemas, exit codes 0..9, dual-line SDK policy, plugin isolation and starter templates.',
  ],
  [
    'seo-geo-component-guard',
    'L2',
    'Audit SSR first paint, canonical/hreflang tags, FAQ JSON-LD parity and GSC/IndexNow signals.',
  ],
  [
    'aisaas-game-release',
    'L2',
    'Verify HTML5 portal and mini-game asset budgets, gameplay walkthroughs and ad hygiene (@aisaaskit/plugin-game).',
  ],
  [
    'aisaas-ml-loop',
    'L2',
    'Curate PII-redacted datasets, train and quantize 3–5B vertical models and run 4-tier canary routing (@aisaaskit/plugin-ml).',
  ],
  [
    'aisaas-growth-ops',
    'L3',
    'Run multi-site growth audits, 8-dimension site diagnosis, 4-layer economics, distribution and experiments.',
  ],
  [
    'aisaas-meta-evolution',
    'L4',
    'Diagnose LoopLog regressions, replay single-variable workflow edits and require human promotion.',
  ],
] as const

export const faq: FaqItem[] = [
  {
    question: 'Do I need an API key to get started?',
    answer:
      'No. You can scaffold an app, use the command builder and run the generated scripted evaluation without a model key. Live inference needs a configured gateway and credentials.',
  },
  {
    question: 'Can I use Kit outside Cloudflare Workers?',
    answer:
      'Yes. Cloudflare Workers is the first-class built-in deploy adapter today, while @aisaaskit/kit is built on portable Web-Standard Request/Response handlers and swappable adapters (D1, Node SQLite, PostgreSQL, MySQL, R2/S3 and KV/Redis). You can run Kit in Node.js or containers today, and future deploy adapters such as Vercel plug into the same contract without rewriting app or agent logic.',
  },
  {
    question: 'When do I need the sandbox runner?',
    answer:
      'Use it when an agent needs to run shell commands. File tools can use WorkspaceFS directly. For public multi-tenant production, prefer microVM isolation via Cloudflare Containers or E2B with lazySandbox; for local dev or single-tenant hosts, configure Linux bubblewrap and disable networking on sandbox-runner.',
  },
  {
    question: 'Can a coding agent deploy to production on its own?',
    answer:
      'Production push requires a release plan and an explicit approval token. The --yes flag alone cannot authorize it. Review the commit and build proof before approving a plan.',
  },
  {
    question: 'What happens if an evaluation judge misses a canary?',
    answer:
      'A surviving canary invalidates the judge. Inspect the assertion and the deliberately failing case before treating the scorecard as release evidence.',
  },
]
