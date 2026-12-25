import { buildPageHeadMeta, renderPageHeadHtml } from '@aisaaskit/kit/seo'
import { version } from '../data/landing.js'

export interface RouteMeta {
  path: string
  title: string
  description: string
  breadcrumbLabel?: string
  canonicalUrl?: string
  noindex?: boolean
}

export const ROUTE_META: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    title: 'AISaaS Kit — TypeScript AI SaaS Kit for Cloudflare Workers',
    description:
      'Coding-agent-first TypeScript SDK, CLI and Control Plane for Cloudflare Workers + D1: Paddle billing, AI cost guardrails, SEO/GEO and Playwright QA.',
    breadcrumbLabel: 'Home',
    canonicalUrl: 'https://aisaaskit.app/',
  },
  '/docs': {
    path: '/docs',
    title: 'Quickstart — Cloudflare Workers AI SaaS Kit Docs',
    description:
      'Equip Claude Code, Codex, Cursor or Antigravity with AISaaS Kit in three steps, or scaffold a Cloudflare Workers + D1 React 19 + Hono SaaS app locally.',
    breadcrumbLabel: 'Quickstart',
  },
  '/docs/workflows': {
    path: '/docs/workflows',
    title: 'Agent Workflows & 14 Skills — AISaaS Kit Docs',
    description:
      'Seven copy-paste coding-agent workflows, approval guardrails and 14 L1–L4 skills for building, testing and growing Cloudflare Workers + D1 AI SaaS apps.',
    breadcrumbLabel: 'Agent workflows',
  },
  '/docs/cli': {
    path: '/docs/cli',
    title: 'CLI Reference & Playwright QA — AISaaS Kit Docs',
    description:
      'AISaaS CLI reference: progressive JSON schemas, exit codes 0..9, 15-rule SEO/GEO audit (qa seo), Playwright walkthroughs, env diff and plan-gated deploys.',
    breadcrumbLabel: 'CLI reference',
  },
  '/docs/kit': {
    path: '/docs/kit',
    title: 'Kit SDK: D1, Paddle & AI Guardrails — AISaaS Kit',
    description:
      'Portable Web-Standard TypeScript SDK (@aisaaskit/kit): Cloudflare D1/PG/R2 adapters, Paddle and Stripe billing, AI cost guardrails, Hosted MCP and edge SEO.',
    breadcrumbLabel: 'Kit runtime',
  },
  '/docs/agent': {
    path: '/docs/agent',
    title: 'Agents, Approval & Sandbox — AISaaS Kit Docs',
    description:
      'Build stateful multi-tenant AI agents on Cloudflare Workers with Protocol v2 SSE, tool approvals, E2B/Container sandboxes and per-run USD cost ceilings.',
    breadcrumbLabel: 'Agents & sandbox',
  },
  '/docs/evals': {
    path: '/docs/evals',
    title: 'Evals, Playwright QA & Console — AISaaS Kit Docs',
    description:
      'Run canary-gated agent evals, headless Playwright browser walkthroughs, Hosted MCP verification and review Console /quality scorecards before production.',
    breadcrumbLabel: 'Evals & delivery',
  },
  '/docs/growth': {
    path: '/docs/growth',
    title: 'AI Unit Economics & GEO Growth — AISaaS Kit Docs',
    description:
      'Track 4-layer AI unit economics (LLM + sandbox vs revenue), first-party conversion funnels, 15-rule SEO/GEO audits, IndexNow and L1–L4 evolution loops.',
    breadcrumbLabel: 'Growth & evolution',
  },
  '/packages': {
    path: '/packages',
    title: 'npm Packages & 14 Agent Skills — AISaaS Kit',
    description:
      'Install aisaaskit, create-aisaaskit, @aisaaskit/kit, @aisaaskit/core, sandbox-runner and extractors plus 14 coding-agent skills for Cloudflare SaaS.',
    breadcrumbLabel: 'Packages',
  },
  '/playground': {
    path: '/playground',
    title: 'Cloudflare Workers AI SaaS Playground — AISaaS Kit',
    description:
      'Configure a Cloudflare Workers + D1/R2 AI SaaS agent, set USD cost guardrails and copy generated CLI commands and TypeScript code. No API key.',
    breadcrumbLabel: 'Playground',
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

function buildBreadcrumbJsonLd(meta: RouteMeta, root: string): Record<string, unknown> | null {
  if (meta.noindex || meta.path === '/404') return null
  const items: Array<{ '@type': 'ListItem'; position: number; name: string; item: string }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'AISaaS Kit',
      item: `${root}/`,
    },
  ]

  if (meta.path !== '/') {
    if (meta.path.startsWith('/docs/')) {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: 'Documentation',
        item: `${root}/docs`,
      })
      items.push({
        '@type': 'ListItem',
        position: 3,
        name: meta.breadcrumbLabel ?? meta.title,
        item: `${root}${meta.path}`,
      })
    } else {
      items.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.breadcrumbLabel ?? meta.title,
        item: `${root}${meta.path}`,
      })
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }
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
    description:
      'Coding-agent-first TypeScript SDK, CLI and multi-tenant Control Plane for building, verifying and evolving AI SaaS applications on Cloudflare Workers, D1 and R2.',
    email: 'support@aisaaskit.app',
    sameAs: [
      'https://github.com/aisaaskit/aisaas',
      'https://github.com/aisaaskit',
      'https://www.npmjs.com/package/aisaaskit',
      'https://console.aisaaskit.app',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'technical support',
      email: 'support@aisaaskit.app',
    },
  }
  const article = meta.path.startsWith('/docs')
  const breadcrumb = buildBreadcrumbJsonLd(meta, root)
  const ogImage = root + '/og.png'
  const headMeta = buildPageHeadMeta({
    title: meta.title,
    description: meta.description,
    canonicalUrl,
    env: meta.noindex ? 'sandbox' : 'production',
  })
  if (!meta.noindex) {
    headMeta.robots =
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  }
  const webPage = !meta.noindex
    ? {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: meta.title,
        description: meta.description,
        url: canonicalUrl,
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: ogImage,
          contentUrl: ogImage,
          width: 1200,
          height: 630,
        },
        isPartOf: {
          '@type': 'WebSite',
          name: 'AISaaS Kit',
          url: root + '/',
        },
        publisher: org,
      }
    : null
  return renderPageHeadHtml(
    headMeta,
    {
      ogImage,
      ogType: article ? 'article' : 'website',
      jsonLd: [
        org,
        ...(webPage ? [webPage] : []),
        ...(breadcrumb ? [breadcrumb] : []),
        ...(article
          ? [
              {
                '@context': 'https://schema.org',
                '@type': 'TechArticle',
                headline: meta.title,
                description: meta.description,
                url: canonicalUrl,
                mainEntityOfPage: canonicalUrl,
                dateModified: '2026-12-24',
                author: org,
                publisher: org,
              },
            ]
          : meta.path === '/'
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'SoftwareApplication',
                  name: 'AISaaS Kit',
                  applicationCategory: 'DeveloperApplication',
                  applicationSubCategory: 'AI SaaS Starter Kit & TypeScript SDK',
                  operatingSystem: 'Cross-platform',
                  runtimePlatform: 'Cloudflare Workers, D1, R2, Node.js',
                  programmingLanguage: 'TypeScript',
                  softwareRequirements: 'Node.js 24+, TypeScript 5+',
                  softwareVersion: version,
                  url: root,
                  description: meta.description,
                  publisher: org,
                  offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'USD',
                    description: 'MIT-licensed TypeScript SDK and CLI packages on npm',
                  },
                  featureList: [
                    'Cloudflare Workers, D1, R2 and portable PostgreSQL/MySQL/S3 Web-Standard adapters',
                    'Multi-tenant Paddle and Stripe webhook billing with entitlement limits and Better Auth/Clerk/Supabase/JWT bridges',
                    'Dynamic multi-gateway AI routing with per-run USD cost guardrails (maxCostUsd) and E2B/Cloudflare Containers sandboxes',
                    'Built-in 15-rule SEO/GEO static audit CLI (aisaaskit qa seo), IndexNow submission and Playwright browser walkthroughs',
                    'First-party /e conversion funnel tracking and 4-layer AI unit economics (LLM + sandbox compute vs revenue) in AISaaS Console',
                    'Coding-agent-first CLI with progressive JSON schemas, exit codes 0..9, AppGraph contract diffs and 14 L1–L4 workflow skills',
                  ],
                },
              ]
            : []),
      ],
    },
  )
}
