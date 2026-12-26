import React, { useEffect, useRef, useState } from 'react'
import { AnswerCard } from '../components/AnswerCard.js'
import { Code } from '../components/Code.js'
import { FaqAccordion } from '../components/FaqAccordion.js'
import { Layout } from '../components/Layout.js'
import { RelatedLinks } from '../components/RelatedLinks.js'
import { ResultSpacer } from '../components/ResultSpacer.js'
import { links, version, type FaqItem } from '../data/landing.js'
import { trackSiteEvent } from '../lib/tracker.js'

type AuditGrade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F'
type AuditCategory =
  | 'Edge & Security'
  | 'SSR & First Paint'
  | 'GEO & Schema'
  | 'AI Discovery'

interface AuditCheckView {
  id: string
  category: AuditCategory
  label: string
  passed: boolean
  severity: 'critical' | 'important' | 'recommended'
  weight: number
  detail: string
  fixHint: string
  kitFix: string
}

interface AuditReportView {
  ok: true
  targetUrl: string
  requestedUrl: string
  redirectCount: number
  fetchedAt: string
  durationMs: number
  score: number
  grade: AuditGrade
  passedCount: number
  failedCount: number
  totalChecks: number
  checks: readonly AuditCheckView[]
  summary: string
  badgeUrl: string
  badgeMarkdown: string
  cliCommand: string
  isSample?: boolean
}

const REFERENCE_REPORT: AuditReportView = {
  ok: true,
  targetUrl: 'https://aisaaskit.app/',
  requestedUrl: 'https://aisaaskit.app/',
  redirectCount: 0,
  fetchedAt: '2026-12-25T00:00:00.000Z',
  durationMs: 68,
  score: 100,
  grade: 'A+',
  passedCount: 15,
  failedCount: 0,
  totalChecks: 15,
  isSample: true,
  summary:
    'Reference baseline: aisaaskit.app passes all 15/15 2026 AI Search / GEO & Edge SSR readiness checks (100/100, Grade A+). Enter your own URL above to run a live edge audit.',
  badgeUrl: 'https://aisaaskit.app/api/audit/badge.svg?score=100&grade=A%2B',
  badgeMarkdown:
    '[![2026 GEO & SSR Readiness](https://aisaaskit.app/api/audit/badge.svg?score=100&grade=A%2B)](https://aisaaskit.app/audit)',
  cliCommand: 'npx aisaaskit qa seo --url https://aisaaskit.app/',
  checks: [
    {
      id: 'https_hsts',
      category: 'Edge & Security',
      label: 'HTTPS + HSTS Transport Security',
      passed: true,
      severity: 'important',
      weight: 6,
      detail: 'HTTPS active with Strict-Transport-Security (max-age=31536000; includeSubDomains; preload).',
      fixHint: 'Redirect HTTP to HTTPS with 301 and return Strict-Transport-Security.',
      kitFix: `response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload')`,
    },
    {
      id: 'title_length',
      category: 'SSR & First Paint',
      label: 'SSR <title> Budget (15–65 chars)',
      passed: true,
      severity: 'important',
      weight: 6,
      detail: '"AISaaS Kit — Ship Profitable AI SaaS on Cloudflare Workers" (58 chars).',
      fixHint: 'Emit a descriptive 15–60 character <title> in SSR HTML before first byte.',
      kitFix: `import { buildPageHeadMeta, renderPageHeadHtml } from '@aisaaskit/kit/seo'`,
    },
    {
      id: 'meta_description',
      category: 'SSR & First Paint',
      label: 'SSR Meta Description (50–165 chars)',
      passed: true,
      severity: 'important',
      weight: 6,
      detail: 'Found meta description (154 chars).',
      fixHint: 'Render a 50–160 character outcome-focused <meta name="description">.',
      kitFix: `buildPageHeadMeta({ title, description, canonicalUrl })`,
    },
    {
      id: 'canonical_tag',
      category: 'SSR & First Paint',
      label: 'Valid <link rel="canonical">',
      passed: true,
      severity: 'important',
      weight: 6,
      detail: 'Canonical points to https://aisaaskit.app/.',
      fixHint: 'Declare an explicit absolute HTTPS canonical URL on every indexable route.',
      kitFix: `<link rel="canonical" href="https://your-app.com/" />`,
    },
    {
      id: 'single_h1',
      category: 'SSR & First Paint',
      label: 'Single Semantic <h1> Heading',
      passed: true,
      severity: 'critical',
      weight: 6,
      detail: '1 <h1> found in initial SSR HTML.',
      fixHint: 'Render exactly one primary <h1> per page in initial SSR HTML.',
      kitFix: `<h1>Ship & Autonomously Grow Profitable AI SaaS</h1>`,
    },
    {
      id: 'ssr_word_count',
      category: 'SSR & First Paint',
      label: 'Zero-JS First-Paint SSR Copy (>= 60 words)',
      passed: true,
      severity: 'critical',
      weight: 12,
      detail: '1,420+ visible words rendered in initial HTML without executing JavaScript.',
      fixHint: 'Prerender routes at build time or via Hono Worker SSR instead of shipping an empty CSR <div id="root"></div>.',
      kitFix: `"build": "vite build && vite build --ssr web/src/entry-server.tsx --outDir .ssr-dist && node scripts/prerender.mjs"`,
    },
    {
      id: 'answer_capsule',
      category: 'GEO & Schema',
      label: 'Extractable GEO Answer Capsule',
      passed: true,
      severity: 'important',
      weight: 8,
      detail: 'Detected structured GEO AnswerCard / Short-answer summary block in SSR HTML.',
      fixHint: 'Place a concise 40–90 word "Short answer:" AnswerCard capsule near the top of key pages.',
      kitFix: `<AnswerCard variant="capsule" leadLabel="Short answer:" heading="What is MyApp?" summary="..." />`,
    },
    {
      id: 'jsonld_schema',
      category: 'GEO & Schema',
      label: 'Valid JSON-LD Structured Data',
      passed: true,
      severity: 'important',
      weight: 8,
      detail: 'Parsed 5 JSON-LD blocks: Organization, WebPage, BreadcrumbList, SoftwareApplication, FAQPage.',
      fixHint: 'Emit Organization, WebPage, SoftwareApplication and BreadcrumbList JSON-LD blocks via @aisaaskit/kit/seo.',
      kitFix: `renderPageHeadHtml(headMeta, { ogImage, jsonLd: [org, webPage, softwareApp] })`,
    },
    {
      id: 'faq_parity',
      category: 'GEO & Schema',
      label: 'Visible <details> ↔ FAQPage JSON-LD Parity',
      passed: true,
      severity: 'recommended',
      weight: 5,
      detail: 'Exact parity: 8 visible <details> FAQ items match FAQPage JSON-LD.',
      fixHint: 'Drive visible <details> markup and FAQPage JSON-LD from the exact same data array.',
      kitFix: `const faqJsonLd = buildFaqPageJsonLd(faqItems)`,
    },
    {
      id: 'max_image_preview',
      category: 'GEO & Schema',
      label: 'Indexable Meta & max-image-preview:large',
      passed: true,
      severity: 'recommended',
      weight: 5,
      detail: 'Explicit max-image-preview:large robots directive active for SERP & AI cards.',
      fixHint: 'Include max-image-preview:large, max-snippet:-1 on public routes.',
      kitFix: `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
    },
    {
      id: 'og_social_card',
      category: 'SSR & First Paint',
      label: 'Raster 1200×630 Open Graph Image (non-SVG)',
      passed: true,
      severity: 'recommended',
      weight: 6,
      detail: 'Valid raster og:image declared (https://aisaaskit.app/og.png).',
      fixHint: 'Serve a 1200×630 PNG or WebP og:image (never .svg).',
      kitFix: `aisaaskit project assets optimize --json`,
    },
    {
      id: 'ai_crawlers_allowed',
      category: 'AI Discovery',
      label: 'AI Search Crawlers Allowed (GPTBot, ClaudeBot, PerplexityBot)',
      passed: true,
      severity: 'critical',
      weight: 7,
      detail: 'GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot are permitted in /robots.txt.',
      fixHint: 'Allow GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and Google-Extended in public/robots.txt.',
      kitFix: `User-agent: GPTBot\nAllow: /`,
    },
    {
      id: 'llms_txt',
      category: 'AI Discovery',
      label: 'Published Markdown /llms.txt (no SPA fallback)',
      passed: true,
      severity: 'important',
      weight: 8,
      detail: '/llms.txt returned structured Markdown index.',
      fixHint: 'Publish a concise Markdown /llms.txt index with a > Short answer blockquote and canonical doc links.',
      kitFix: `# MyApp\n\n> Short answer: ...`,
    },
    {
      id: 'xml_sitemap',
      category: 'AI Discovery',
      label: 'Valid XML Sitemap (/sitemap.xml)',
      passed: true,
      severity: 'important',
      weight: 6,
      detail: '/sitemap.xml valid (12 canonical <loc> entries).',
      fixHint: 'Publish public/sitemap.xml listing every canonical indexable URL.',
      kitFix: `aisaaskit qa smoke --url https://your-app.com --sitemap --json`,
    },
    {
      id: 'zero_template_leak',
      category: 'Edge & Security',
      label: 'Zero SSR Template Interpolation Leaks',
      passed: true,
      severity: 'recommended',
      weight: 5,
      detail: '0 uninitialized attribute, NaN or object-coercion template leaks found in SSR HTML.',
      fixHint: 'Guard nullable SSR props and run aisaaskit qa seo --json in CI.',
      kitFix: `npx aisaaskit qa seo --url https://your-app.com`,
    },
  ],
}

const PRESETS = [
  ['aisaaskit.app', 'https://aisaaskit.app', 'Edge SSR + GEO reference'],
  ['example.com', 'https://example.com', 'Minimal static HTML baseline'],
] as const

export const AUDIT_FAQ: readonly FaqItem[] = [
  {
    question:
      'Why do client-only Lovable, Bolt or Vite SPAs score poorly on 2026 AI Search & GEO checks?',
    answer:
      'Most AI answer crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot) fetch raw initial HTML without executing heavy client-side JavaScript bundles. When a page ships an empty CSR root container shell or returns index.html for /llms.txt, answer engines see zero body copy, zero JSON-LD entities and no extractable AnswerCard summary.',
  },
  {
    question: 'What does the 15-rule Live GEO & Edge SSR Auditor check?',
    answer:
      'The edge Worker fetches your target URL alongside /robots.txt, /llms.txt and /sitemap.xml in parallel and evaluates 15 weighted signals: HTTPS + HSTS, title and meta description character budgets, canonical URLs, a single semantic H1 heading, 60+ visible zero-JS SSR words, extractable AnswerCard capsules, valid JSON-LD schemas, visible details/summary FAQ parity with FAQPage JSON-LD, max-image-preview:large, raster 1200×630 og:image, AI crawler permissions, real Markdown /llms.txt, valid XML sitemap and zero uninitialized template interpolation leaks.',
  },
  {
    question: 'How is the Live Auditor protected against SSRF or internal network probing?',
    answer:
      'POST /api/audit enforces strict URL and redirect validation on every hop (manual redirect handling, max 3 hops, 7s timeout, 512 KB body cap and per-IP rate limiting), blocking non-HTTP(S) schemes, URL credentials, non-80/443 ports, localhost/.local/.internal domains, IPv4 private/loopback/link-local/CGNAT ranges and IPv6 loopback/ULA/link-local/IPv4-mapped/NAT64/6to4/Teredo literals.',
  },
  {
    question: 'Can I run the exact same GEO & SSR audit locally or inside GitHub Actions CI?',
    answer:
      'Yes. Run npx aisaaskit qa seo --url https://your-app.com (or aisaaskit qa seo --json inside an AISaaS Kit repository) for deterministic JSON output and exit codes 0..9 with zero signup or API key required.',
  },
]

function gradeToneClass(grade: AuditGrade): string {
  if (grade === 'A+' || grade === 'A') return 'tone-emerald'
  if (grade === 'B') return 'tone-cobalt'
  if (grade === 'C') return 'tone-amber'
  return 'tone-crimson'
}

export function AuditPage() {
  const [urlInput, setUrlInput] = useState('https://aisaaskit.app')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [report, setReport] = useState<AuditReportView>(REFERENCE_REPORT)
  const [filter, setFilter] = useState<'all' | 'failed' | 'passed'>('all')
  const [badgeCopied, setBadgeCopied] = useState(false)
  const [expandedFixes, setExpandedFixes] = useState<Record<string, boolean>>({})
  const scorecardRef = useRef<HTMLElement | null>(null)

  const executeAudit = async (target: string) => {
    const cleaned = target.trim()
    if (!cleaned) {
      setError('Enter a public domain or https:// URL to audit.')
      return
    }
    setError('')
    setLoading(true)
    trackSiteEvent('tool_started', { tool: 'geo_auditor' })

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: cleaned }),
      })
      const data = (await res.json()) as
        | AuditReportView
        | { ok: false; error?: { code?: string; message?: string } }

      if (!res.ok || !data.ok) {
        const msg =
          (!data.ok && data.error?.message) ||
          `Audit failed with HTTP ${res.status}.`
        setError(msg)
        return
      }

      setReport({ ...data, isSample: false })
      setFilter(data.failedCount > 0 ? 'all' : 'all')
      trackSiteEvent('tool_generated', {
        tool: 'geo_auditor',
        score: data.score,
        grade: data.grade,
      })
      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => {
          scorecardRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          })
        })
      }
    } catch {
      setError(
        'Network error reaching /api/audit. Check your connection or run npx aisaaskit qa seo locally.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined') return
    const q = new URLSearchParams(window.location.search).get('url')?.trim()
    if (q) {
      setUrlInput(q)
      void executeAudit(q)
    }
  }, [])

  const handleCopyBadge = async () => {
    try {
      await navigator.clipboard.writeText(report.badgeMarkdown)
      setBadgeCopied(true)
      trackSiteEvent('export_copied', { label: 'audit_readme_badge' })
      window.setTimeout(() => setBadgeCopied(false), 1800)
    } catch {
      // Ignore clipboard failure
    }
  }

  const visibleChecks = report.checks.filter((c) =>
    filter === 'failed' ? !c.passed : filter === 'passed' ? c.passed : true,
  )

  const localBadgeSrc = `/api/audit/badge.svg?score=${report.score}&grade=${encodeURIComponent(report.grade)}`
  const shareText = `Scored ${report.score}/100 (${report.grade}) on the 2026 AI Search / GEO & Edge SSR Readiness Audit for ${report.targetUrl} via @aisaaskit — test any Next.js, Lovable, Bolt or Cloudflare site in 10s:`
  const shareOnXHref = `https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent('https://aisaaskit.app/audit')}`

  return (
    <Layout>
      <div className="wrap inner audit-page">
        <div className="eyebrow">
          Zero-Install Live Diagnostic · v{version}
        </div>
        <h1>2026 AI Search / GEO &amp; Edge SSR Auditor</h1>
        <p className="intro">
          Test any live Next.js, Lovable, Bolt, Vercel or Cloudflare site in
          seconds. Our edge Worker inspects raw first-paint HTML,{' '}
          <code>/robots.txt</code>, <code>/llms.txt</code> and{' '}
          <code>/sitemap.xml</code> across 15 empirical GEO &amp; SSR checks —
          zero login, zero API keys.
        </p>

        <section className="audit-box" aria-label="Run live URL audit">
          <form
            className="audit-form"
            onSubmit={(e) => {
              e.preventDefault()
              void executeAudit(urlInput)
            }}
          >
            <label htmlFor="audit-url-input" className="audit-label">
              Public site URL to audit
            </label>
            <div className="audit-input-row">
              <input
                id="audit-url-input"
                name="url"
                type="text"
                value={urlInput}
                maxLength={2048}
                placeholder="https://your-app.com"
                autoComplete="off"
                spellCheck={false}
                required
                onChange={(e) => setUrlInput(e.target.value)}
              />
              <button
                type="submit"
                className="button blue audit-submit"
                disabled={loading}
              >
                {loading ? 'Auditing live URL…' : 'Run 15-Rule Audit →'}
              </button>
            </div>
          </form>

          <div className="audit-presets" aria-label="Instant sample presets">
            <span>Try instant preset:</span>
            {PRESETS.map(([label, presetUrl, note]) => (
              <button
                key={label}
                type="button"
                className="preset-chip"
                disabled={loading}
                onClick={() => {
                  setUrlInput(presetUrl)
                  void executeAudit(presetUrl)
                }}
              >
                <strong>{label}</strong> <small>{note}</small>
              </button>
            ))}
          </div>

          {error ? (
            <p className="audit-error" role="alert">
              {error}
            </p>
          ) : null}
        </section>

        <ResultSpacer
          minHeight="540px"
          label="2026 GEO & Edge SSR scorecard"
          className={loading ? 'paused' : undefined}
        >
          <section
            ref={scorecardRef}
            className="scorecard"
            aria-labelledby="scorecard-heading"
          >
            <div className="scorecard-top">
              <div className={`score-ring ${gradeToneClass(report.grade)}`}>
                <div className="score-num">
                  <strong>{report.score}</strong>
                  <span>/100</span>
                </div>
                <div className="score-grade">Grade {report.grade}</div>
              </div>

              <div className="score-meta">
                <div className="kicker">
                  {report.isSample ? 'REFERENCE BASELINE · ' : 'LIVE EDGE AUDIT · '}
                  {report.passedCount}/{report.totalChecks} PASSED · {report.durationMs}ms
                </div>
                <h2 id="scorecard-heading">{report.targetUrl}</h2>
                <p>{report.summary}</p>
              </div>
            </div>

            <div className="share-bar">
              <div className="badge-preview">
                <span>README Badge:</span>
                <img
                  src={localBadgeSrc}
                  alt={`2026 GEO and SSR score ${report.score} out of 100 (${report.grade})`}
                  width={212}
                  height={20}
                />
              </div>
              <div className="share-actions">
                <button
                  type="button"
                  className="button dark"
                  onClick={() => void handleCopyBadge()}
                >
                  {badgeCopied ? 'Copied Markdown Badge ✓' : 'Copy GitHub README Badge'}
                </button>
                <a
                  className="button"
                  href={shareOnXHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackSiteEvent('export_copied', { label: 'audit_share_x' })
                  }
                >
                  Share on X ↗
                </a>
              </div>
            </div>

            <Code
              label="Reproduce locally or gate CI with exit codes 0..9"
              code={report.cliCommand}
            />

            <div className="check-filters" role="group" aria-label="Filter checks">
              {(
                [
                  ['all', `All checks (${report.totalChecks})`],
                  ['failed', `Needs fix (${report.failedCount})`],
                  ['passed', `Passed (${report.passedCount})`],
                ] as const
              ).map(([key, text]) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  onClick={() => setFilter(key)}
                >
                  {text}
                </button>
              ))}
            </div>

            {visibleChecks.length === 0 ? (
              <p className="empty-filter">
                Zero checks in this filter — switch tabs above to inspect all 15
                signals.
              </p>
            ) : (
              <ul className="check-list">
                {visibleChecks.map((chk) => {
                  const showFix = !chk.passed || Boolean(expandedFixes[chk.id])
                  return (
                    <li
                      key={chk.id}
                      className={chk.passed ? 'check-card pass' : 'check-card fail'}
                    >
                      <div className="check-head">
                        <div className="check-title-group">
                          <span
                            className={
                              chk.passed ? 'check-pill pass' : 'check-pill fail'
                            }
                          >
                            {chk.passed ? 'PASS' : 'FIX'}
                          </span>
                          <span className="check-cat">{chk.category}</span>
                          <h3>{chk.label}</h3>
                        </div>
                        <div className="check-right">
                          <span className="check-pts">+{chk.weight} pts</span>
                          {chk.passed ? (
                            <button
                              type="button"
                              className="toggle-fix"
                              onClick={() =>
                                setExpandedFixes((prev) => ({
                                  ...prev,
                                  [chk.id]: !prev[chk.id],
                                }))
                              }
                            >
                              {showFix ? 'Hide @aisaaskit/kit pattern' : 'Show @aisaaskit/kit pattern'}
                            </button>
                          ) : null}
                        </div>
                      </div>
                      <p className="check-detail">{chk.detail}</p>
                      {showFix ? (
                        <div className="check-remediation">
                          <p>
                            <strong>How to fix:</strong> {chk.fixHint}
                          </p>
                          <Code
                            label={`@aisaaskit/kit · ${chk.id}`}
                            code={chk.kitFix}
                          />
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </ResultSpacer>

        <section
          className="audit-monitor-cta"
          aria-labelledby="audit-monitor-heading"
        >
          <div>
            <div className="kicker">
              STACK-AGNOSTIC MONITORING · WORKS ON NEXT.JS, LOVABLE, BOLT, VERCEL &amp; CLOUDFLARE
            </div>
            <h2 id="audit-monitor-heading">
              Monitor {report.targetUrl} automatically on schedule
            </h2>
            <p>
              Run scheduled Rubric v5 SEO/GEO static patrols, 1P{' '}
              <code>/e</code> funnel attribution &amp; 4-layer AI cost tracking
              (<strong>250 Patrol Credits/mo included</strong>; run unlimited
              Playwright walkthroughs locally via MIT CLI; Managed Cloud
              Playwright &amp; 4-engine prompt tracking on roadmap) — no
              framework migration required.
            </p>
          </div>
          <div className="audit-monitor-actions">
            <a
              className="button blue"
              href={`https://console.aisaaskit.app/access?tab=billing&plan=pro&monitor_url=${encodeURIComponent(report.targetUrl)}`}
            >
              Monitor This URL ($29/mo Pro) ↗
            </a>
            <a className="button" href="/pricing">
              Open-Core &amp; Blueprints →
            </a>
          </div>
        </section>

        <div className="pricing-section audit-geo-capsule">
          <AnswerCard
            id="audit-short-answer"
            variant="capsule"
            eyebrow="Short answer · Why zero-JS first paint matters in 2026"
            heading="What makes a SaaS visible to ChatGPT, Claude, Perplexity & Google AI Overviews?"
            leadLabel="Short answer:"
            summary="AI answer crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot) prioritize fast, zero-login-wall SSR HTML containing >=60 visible words on first paint, a concise AnswerCard summary, valid Organization/SoftwareApplication/FAQPage JSON-LD in exact parity with visible <details> markup, explicit robots.txt permissions and a clean Markdown /llms.txt index. Client-only <div id='root'></div> SPAs look empty to non-JS crawlers."
          />
        </div>

        <div className="pricing-section">
          <FaqAccordion
            id="audit-faq"
            heading="2026 GEO & Edge SSR Auditor FAQ"
            items={AUDIT_FAQ}
          />
        </div>

        <div className="pricing-section last">
          <RelatedLinks
            heading="Fix every failed check out of the box"
            links={[links[0], links[3], links[9] ?? links[7]]}
          />
        </div>
      </div>
    </Layout>
  )
}
