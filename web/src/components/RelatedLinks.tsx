import React from 'react'
import type { RelatedLinkItem } from '../data/landing.js'

export interface RelatedLinksProps {
  heading?: string
  links: readonly RelatedLinkItem[]
}

export function RelatedLinks({
  heading = 'Related Resources',
  links,
}: RelatedLinksProps) {
  return (
    <section aria-labelledby="related-links-heading" data-geo-block="related-links">
      <h2 id="related-links-heading">{heading}</h2>
      <nav aria-label="Related resources">
        <ul className="related-grid">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href}>
                <strong>{link.title}</strong>
                <span>{link.description}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}
