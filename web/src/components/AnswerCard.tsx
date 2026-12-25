import React from 'react'

export interface AnswerCardProps {
  id?: string
  eyebrow?: string
  heading: string
  leadLabel?: string
  summary: string
  highlights?: readonly string[]
  variant?: 'default' | 'capsule'
}

export function AnswerCard({
  id = 'answer-card-heading',
  eyebrow,
  heading,
  leadLabel,
  summary,
  highlights = [],
  variant = 'default',
}: AnswerCardProps) {
  return (
    <section
      aria-labelledby={id}
      className={variant === 'capsule' ? 'answer-card geo-capsule answer-capsule' : 'answer-card'}
      data-geo-block="answer-card"
    >
      {eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
      <h2 id={id}>{heading}</h2>
      <p>
        {leadLabel ? <strong className="answer-lead">{leadLabel} </strong> : null}
        {summary}
      </p>
      {highlights.length > 0 ? (
        <ul className="answer-facts">
          {highlights.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
