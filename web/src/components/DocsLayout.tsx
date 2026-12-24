import React, { useEffect, useRef, useState } from 'react'
import { links } from '../data/landing.js'
import { usePathname } from '../lib/router.js'
import { Layout } from './Layout.js'
import { ResponsivePicture } from './ResponsivePicture.js'

export interface DocsIllustration {
  src: string
  alt: string
  caption?: string
}

export interface DocsLayoutProps {
  description: string
  heading?: string
  illustration?: DocsIllustration
  children: React.ReactNode
}

export function DocsLayout({
  description,
  heading,
  illustration,
  children,
}: DocsLayoutProps) {
  const path = usePathname()
  const [navOpen, setNavOpen] = useState(false)
  const asideRef = useRef<HTMLElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)

  const index = Math.max(
    0,
    links.findIndex((item) => item.href === path),
  )
  const current = links[index] ?? links[0]
  const next = links[index + 1] ?? links[0]

  useEffect(() => {
    setNavOpen(false)
  }, [path])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const narrow = window.matchMedia('(max-width: 760px)')
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && navOpen) {
        setNavOpen(false)
        toggleRef.current?.focus()
      }
    }
    const onResize = () => setNavOpen(false)
    const onClick = (e: MouseEvent) => {
      if (!navOpen) return
      if (asideRef.current && !asideRef.current.contains(e.target as Node)) {
        setNavOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    narrow.addEventListener('change', onResize)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      narrow.removeEventListener('change', onResize)
      document.removeEventListener('click', onClick)
    }
  }, [navOpen])

  return (
    <Layout
      extraDrawerOpen={navOpen}
      onDismissExtraDrawer={() => {
        setNavOpen(false)
        toggleRef.current?.focus()
      }}
    >
      <div className="docs wrap">
        <aside ref={asideRef} className={navOpen ? 'drawer-open' : undefined}>
          <div className="eyebrow">Documentation</div>
          <button
            ref={toggleRef}
            type="button"
            className="contents"
            aria-controls="docs-nav"
            aria-expanded={navOpen}
            onClick={() => setNavOpen((v) => !v)}
          >
            Browse documentation
          </button>
          <nav
            aria-label="Documentation"
            id="docs-nav"
            className={navOpen ? 'open' : undefined}
          >
            {links
              .filter((item) => item.href.startsWith('/docs'))
              .map((item, i) => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={index === i ? 'page' : undefined}
                >
                  {item.title}
                </a>
              ))}
          </nav>
        </aside>
        <article>
          <div className="eyebrow">Guide / 0{index + 1}</div>
          <h1>{heading || current.title}</h1>
          <p>{description}</p>
          {illustration ? (
            <div className="art-frame doc-visual">
              <ResponsivePicture
                src={illustration.src}
                webpSrc={illustration.src}
                width={1280}
                height={720}
                alt={illustration.alt}
              />
              {illustration.caption ? (
                <p className="art-caption">{illustration.caption}</p>
              ) : null}
            </div>
          ) : null}
          {children}
          <nav className="next" aria-label="Guide navigation">
            <a href={index ? links[index - 1].href : '/'}>
              ← {index ? links[index - 1].title : 'Home'}
            </a>
            <a href={next.href}>{next.title} →</a>
          </nav>
        </article>
      </div>
    </Layout>
  )
}
