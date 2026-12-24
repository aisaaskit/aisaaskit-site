import React from 'react'
import { buildFaqPageJsonLd } from '@aisaaskit/kit/seo'
import type { FaqItem } from '../data/landing.js'

export interface FaqAccordionProps {
  id?: string
  heading?: string
  items: readonly FaqItem[]
}

export function FaqAccordion({
  id = 'faq',
  heading = 'Frequently Asked Questions',
  items,
}: FaqAccordionProps) {
  const faqJsonLd = buildFaqPageJsonLd(items)

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      data-geo-block="faq-accordion"
    >
      <h2 id={`${id}-heading`}>{heading}</h2>
      <div className="faq-list">
        {items.map((item) => (
          <details key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </section>
  )
}
