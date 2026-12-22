export interface FaqItem {
  question: string
  answer: string
}

export interface ComparisonRow {
  metric: string
  freeTier: string
  proTier: string
}

export interface RelatedLinkItem {
  href: string
  title: string
  description: string
}

export const LANDING_META = {
  title: 'aisaaskit — Content Readiness Checker',
  description:
    'Run fast, login-free structured analysis with zero-JS SSR first paint, clear metrics, and privacy-first reporting.',
  canonicalPath: '/',
} as const

export const ANSWER_CARD = {
  heading: 'How your score works',
  summary:
    'Each draft starts at 50 points. We add 20 points at 30 words, 10 more at 80 words, 10 for a heading and 10 for a link. The score measures structure and length. It cannot predict search rankings.',
  highlights: [
    'Use Markdown or HTML headings to make sections easy to scan.',
    'Include a link to the original source of each important claim.',
  ],
} as const

export const COMPARISON_COLUMNS = ['Capability', 'Free Public Tool', 'Pro Plan'] as const

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  {
    metric: 'Analyze text', freeTier:'Included',proTier:'Included'
  },
  { metric: 'Copy summary',freeTier:'Included',proTier:'Included'},
  { metric: 'CSV download',freeTier:'Unavailable',proTier:'Included'},
] as const

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    question: 'Do I need an account to use aisaaskit?',
    answer:
      'No. The core analyzer is publicly accessible with zero login wall so you can run checks immediately.',
  },
  {
    question: 'How does aisaaskit calculate the readiness score?',
    answer:
      'The analyzer evaluates visible word count, heading hierarchy, and reference link structure to produce a transparent 0-100 score.',
  },
  {
    question: 'Is my submitted text kept private?',
    answer:
      'Yes. Analysis runs on isolated Cloudflare Workers and stores the word count and score. Your draft text is not stored.',
  },
] as const

export const RELATED_LINKS: readonly RelatedLinkItem[] = [
  {
    href: '/#workbench',
    title: 'Instant Analyzer Workbench',
    description: 'Paste any snippet and get a deterministic readiness score immediately.',
  },
  {
    href: '/#comparison',
    title: 'Free vs Pro Comparison',
    description: 'Compare analysis and export options.',
  },
  {
    href: '/#faq',
    title: 'Frequently Asked Questions',
    description: 'Read verified answers about privacy, scoring, and public access.',
  },
  {
    href: '/llms.txt',
    title: 'AI Crawler Summary (llms.txt)',
    description: 'Machine-readable overview of capabilities and citation guidance.',
  },
] as const
