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
export const version = '0.2.22'
export const packages = [
  [
    'cli',
    version,
    'Scaffold apps, inspect contracts, run QA and plan releases.',
  ],
  [
    'kit',
    version,
    'Compose AI routing, agent sessions, storage, identity and billing.',
  ],
  ['core', version, 'Share schema types, CLI contracts and exit codes.'],
  [
    'sandbox-runner',
    version,
    'Host the HTTP execution and file service on a Linux machine.',
  ],
  [
    'extractors',
    '0.1.0',
    'Extract video, transcripts, comments and web pages for analysis.',
  ],
].map(([name, version, purpose]) => ({
  metric: '@aisaaskit/' + name,
  version,
  purpose,
}))
export const links = [
  ['/docs', 'Quickstart', 'Create a project and run it locally.'],
  ['/docs/cli', 'CLI reference', 'Inspect commands and handle failures.'],
  ['/docs/kit', 'Kit runtime', 'Choose storage, auth and AI adapters.'],
  ['/docs/agent', 'Agents & sandbox', 'Stream runs and approve tool calls.'],
  ['/docs/evals', 'Evals & delivery', 'Test behavior before a release.'],
  ['/packages', 'Packages', 'Browse npm modules and coding skills.'],
  ['/playground', 'Playground', 'Configure an agent in your browser.'],
].map(([href, title, description]) => ({ href, title, description }))
export const faq = [
  {
    question: 'Do I need an API key to get started?',
    answer:
      'No. You can scaffold an app, use the command builder and run the generated scripted evaluation without a model key. Live inference needs a configured gateway and credentials.',
  },
  {
    question: 'Can I use Kit outside Cloudflare Workers?',
    answer:
      'Yes. Import individual TypeScript modules and supply compatible adapters. For example, a Node.js service can use PostgreSQL for sessions and S3-compatible object storage. The tool-first deployment path targets Workers.',
  },
  {
    question: 'When do I need the sandbox runner?',
    answer:
      'Use it when an agent needs to run shell commands. File tools can use WorkspaceFS directly. For untrusted execution, configure Linux bubblewrap explicitly and disable networking on the runner.',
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
