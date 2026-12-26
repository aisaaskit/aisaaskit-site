import React, { useEffect, useState } from 'react'
import { usePathname } from '../lib/router.js'
import { trackSiteEvent } from '../lib/tracker.js'
import { SiteHeader } from './SiteHeader.js'

export interface LayoutProps {
  children: React.ReactNode
  extraDrawerOpen?: boolean
  onDismissExtraDrawer?: () => void
}

export function Layout({
  children,
  extraDrawerOpen = false,
  onDismissExtraDrawer,
}: LayoutProps) {
  const path = usePathname()
  const [headerDrawerOpen, setHeaderDrawerOpen] = useState(false)
  const [scrimSignal, setScrimSignal] = useState(0)

  useEffect(() => {
    trackSiteEvent('page_engaged', { path })
  }, [path])

  const anyDrawerOpen = headerDrawerOpen || extraDrawerOpen

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <SiteHeader
        onDrawerChange={setHeaderDrawerOpen}
        scrimDismissSignal={scrimSignal}
      />
      <div
        className="scrim"
        aria-hidden="true"
        hidden={!anyDrawerOpen}
        onClick={() => {
          setScrimSignal((n) => n + 1)
          onDismissExtraDrawer?.()
        }}
      />
      <main id="main">{children}</main>
      <footer>
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <a className="brand" href="/">
              <img src="/mark.png" alt="" width={28} height={21} />
              AISaaS Kit
            </a>
            <p>
              MIT open-core TypeScript SDK, CLI &amp; 16 pure{' '}
              <code>aisaaskit-*</code> skills for profitable AI SaaS on Cloudflare
              Workers, D1 and R2.
            </p>
            <a className="footer-mail" href="mailto:support@aisaaskit.app">
              support@aisaaskit.app
            </a>
          </div>
          <nav className="footer-col" aria-label="Product">
            <div className="footer-heading">Product</div>
            <a href="/audit">10s GEO Auditor</a>
            <a href="/pricing">Open-Core &amp; Pricing</a>
            <a href="/playground">CLI Playground</a>
            <a href="/packages">Packages &amp; Skills</a>
            <a href="https://console.aisaaskit.app">Console Cloud ↗</a>
          </nav>
          <nav className="footer-col" aria-label="Documentation">
            <div className="footer-heading">Documentation</div>
            <a href="/docs">Quickstart</a>
            <a href="/docs/kit">Kit Runtime</a>
            <a href="/docs/cli">CLI Reference</a>
            <a href="/docs/workflows">Agent Workflows</a>
            <a href="/docs/growth">Growth &amp; GEO</a>
          </nav>
          <nav className="footer-col" aria-label="Ecosystem & Machine">
            <div className="footer-heading">Ecosystem</div>
            <a href="https://github.com/aisaaskit/kit">GitHub (MIT) ↗</a>
            <a href="https://www.npmjs.com/org/aisaaskit">npm Registry ↗</a>
            <a href="/mcp">Hosted MCP</a>
            <a href="/SKILL.md">SKILL.md</a>
            <a href="/llms.txt">llms.txt</a>
          </nav>
        </div>
        <div className="wrap footer-legal-bar">
          <span>
            Operated by <strong>Convee</strong> · Developer SDK &amp; QA/GEO SaaS (not a
            payment processor) · Paid cloud orders handled by <strong>Paddle.com</strong> as
            Merchant of Record.
          </span>
          <nav className="footer-legal-links" aria-label="Legal">
            <a href="/terms">Terms of Service</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/refunds">Refund Policy (14-Day)</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
