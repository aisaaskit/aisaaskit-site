import React, { useEffect, useRef, useState } from 'react'
import { links, version } from '../data/landing.js'
import { usePathname } from '../lib/router.js'

export interface SiteHeaderProps {
  onDrawerChange?: (open: boolean) => void
  scrimDismissSignal?: number
}

export function SiteHeader({ onDrawerChange, scrimDismissSignal }: SiteHeaderProps) {
  const path = usePathname()
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)

  const setDrawer = (next: boolean) => {
    setOpen(next)
    onDrawerChange?.(next)
  }

  useEffect(() => {
    if (scrimDismissSignal && open) {
      setDrawer(false)
      toggleRef.current?.focus()
    }
  }, [scrimDismissSignal])

  useEffect(() => {
    setDrawer(false)
  }, [path])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const narrow = window.matchMedia('(max-width: 760px)')
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setDrawer(false)
        toggleRef.current?.focus()
      }
    }
    const onResize = () => setDrawer(false)
    const onDocClick = (e: MouseEvent) => {
      if (!open) return
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setDrawer(false)
      }
    }
    document.addEventListener('keydown', onKey)
    narrow.addEventListener('change', onResize)
    document.addEventListener('click', onDocClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      narrow.removeEventListener('change', onResize)
      document.removeEventListener('click', onDocClick)
    }
  }, [open])

  return (
    <header ref={headerRef} className={open ? 'drawer-open' : undefined}>
      <div className="wrap mast">
        <a href="/" className="brand">
          <img src="/mark.png" alt="" width={34} height={26} />
          AISaaS Kit
        </a>
        <a className="version" href="/docs/cli#release">
          v{version}
        </a>
        <button
          ref={toggleRef}
          type="button"
          className="menu"
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => setDrawer(!open)}
        >
          Menu
        </button>
        <nav id="nav" aria-label="Main" className={open ? 'open' : undefined}>
          {(
            [
              ['/docs', 'Docs'],
              ['/audit', 'Audit'],
              ['/packages', 'Packages'],
              ['/playground', 'Playground'],
              ['/pricing', 'Pricing'],
            ] as const
          ).map(([href, title]) => (
            <a
              key={href}
              href={href}
              aria-current={path.startsWith(href) ? 'page' : undefined}
            >
              {title}
            </a>
          ))}
          <a className="dash-link" href="https://console.aisaaskit.app">
            Console ↗
          </a>
          <a className="ext-link" href="https://github.com/aisaaskit/aisaas">
            GitHub ↗
          </a>
          <a className="npm" href="https://www.npmjs.com/org/aisaaskit">
            npm ↗
          </a>
          <a className="button dark" href={links[0].href}>
            Quickstart <span>→</span>
          </a>
        </nav>
      </div>
    </header>
  )
}
