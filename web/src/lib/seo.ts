import { buildPageHeadMeta, renderPageHeadHtml } from '@aisaaskit/kit/seo'
import { version } from '../data/landing.js'

export interface RouteMeta {
  path: string
  title: string
  description: string
  canonicalUrl?: string
  noindex?: boolean
}

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    title: 'AISaaS Kit — Build AI SaaS at the edge',
    description:
      'Coding-agent-first TypeScript SDK, CLI and Control Plane to discover, build, evaluate, deploy and evolve AI SaaS apps on a portable Web-Standard stack.',
    canonicalUrl: 'https://aisaaskit.app/',
  },
  '/docs': {
    path: '/docs',
    title: 'Quickstart — AISaaS Kit docs',
    description:
      'Equip Claude Code, Codex, Cursor or Antigravity with AISaaS Kit in three steps, or run the CLI manually for local development.',
  },
  '/docs/workflows': {
    path: '/docs/workflows',
    title: 'Agent workflows — AISaaS Kit docs',
    description:
      'Seven ready-to-copy prompt recipes, human-vs-agent approval guardrails and all nine official skills for building and operating AI SaaS with a coding agent.',
  },
  '/docs/cli': {
    path: '/docs/cli',
    title: 'CLI reference — AISaaS Kit docs',
    description:
      'Discover commands from the installed CLI, inspect their effects and handle JSON results in a shell or coding agent.',
  },
  '/docs/kit': {
    path: '/docs/kit',
    title: 'Kit runtime — AISaaS Kit docs',
    description:
      'Portable Web-Standard TypeScript runtime with swappable SQL, R2/S3 storage, AI routing, Hosted MCP, first-party tracking, React 19 UI primitives and edge SEO/GEO.',
  },
  '/docs/agent': {
    path: '/docs/agent',
    title: 'Agents & sandbox — AISaaS Kit docs',
    description:
      'Add a stateful agent to a tool-first app. Stream model and tool events, pause sensitive actions for review and return generated files to their owner.',
  },
  '/docs/evals': {
    path: '/docs/evals',
    title: 'Evals & delivery — AISaaS Kit docs',
    description:
      'Check an agent against a repeatable suite, inspect the judge and verify the deployed application in a real browser.',
  },
  '/docs/growth': {
    path: '/docs/growth',
    title: 'Growth & evolution — AISaaS Kit docs',
    description:
      'Diagnose multi-site funnels with blind-spot disclosure, run bounded experiments, attribute promotion channels and evolve workflows via blind replay.',
  },
  '/packages': {
    path: '/packages',
    title: 'Packages and agent skills — AISaaS Kit',
    description:
      'Install the AISaaS CLI, Kit runtime, core contracts, sandbox runner and extractors. Find the coding agent skills for each delivery task.',
  },
  '/playground': {
    path: '/playground',
    title: 'CLI playground — AISaaS Kit',
    description:
      'Configure an agent, generate CLI commands and copy the matching TypeScript edits for your tool-first project. No API key required.',
  },
  '/404': {
    path: '/404',
    title: 'Page not found — AISaaS Kit',
    description:
      'The requested route does not exist on aisaaskit.app. Return to the homepage, documentation or CLI playground.',
    noindex: true,
  },
}

export const PRERENDER_ROUTES = Object.keys(ROUTE_META)

export function getRouteMeta(pathname: string): RouteMeta {
  return ROUTE_META[pathname] ?? ROUTE_META['/404']
}

export function renderRouteHeadHtml(pathname: string): string {
  const meta = getRouteMeta(pathname)
  const root = 'https://aisaaskit.app'
  const canonicalUrl = meta.canonicalUrl ?? root + (meta.path === '/404' ? '/404' : meta.path)
  const org = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'AISaaS Kit',
    url: root,
    logo: root + '/mark.png',
    email: 'support@aisaaskit.app',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'technical support',
      email: 'support@aisaaskit.app',
    },
  }
  const article = meta.path.startsWith('/docs')
  return renderPageHeadHtml(
    buildPageHeadMeta({
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      env: meta.noindex ? 'sandbox' : 'production',
    }),
    {
      ogImage: root + '/og.png',
      ogType: article ? 'article' : 'website',
      jsonLd: [
        org,
        ...(article
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'TechArticle',
                headline: meta.title,
                description: meta.description,
                url: canonicalUrl,
                author: org,
              },
            ]
          : meta.path === '/'
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'SoftwareApplication',
                  name: 'AISaaS Kit',
                  applicationCategory: 'DeveloperApplication',
                  operatingSystem: 'Cross-platform',
                  softwareVersion: version,
                  url: root,
                  description: meta.description,
                },
              ]
            : []),
      ],
    },
  )
}
