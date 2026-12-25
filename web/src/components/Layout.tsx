import React, { useEffect, useState } from 'react'
import { links } from '../data/landing.js'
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
        <div className="wrap">
          <a className="brand" href="/">
            <img src="/mark.png" alt="" width={28} height={21} />
            AISaaS Kit
          </a>
          <nav aria-label="Footer">
            {links
              .filter((item) =>
                [
                  '/docs',
                  '/docs/workflows',
                  '/docs/growth',
                  '/packages',
                  '/playground',
                  '/pricing',
                  '/audit',
                ].includes(item.href),
              )
              .map((item) => (
                <a key={item.href} href={item.href}>
                  {item.title}
                </a>
              ))}
            <a href="https://console.aisaaskit.app">Console ↗</a>
            <a href="https://github.com/aisaaskit/aisaas">GitHub ↗</a>
            <a href="https://www.npmjs.com/org/aisaaskit">npm ↗</a>
            <a href="/mcp">MCP</a>
            <a href="/SKILL.md">SKILL.md</a>
            <a href="/llms.txt">llms.txt</a>
            <a href="mailto:support@aisaaskit.app">support@aisaaskit.app</a>
          </nav>
        </div>
      </footer>
    </>
  )
}
