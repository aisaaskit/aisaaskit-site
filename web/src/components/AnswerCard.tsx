import React from 'react'

export interface AnswerCardProps {
  heading: string
  summary: string
  highlights?: readonly string[]
}

export function AnswerCard({ heading, summary, highlights = [] }: AnswerCardProps) {
  return (
    <section
      aria-labelledby="answer-card-heading"
      className="answer-card"
      data-geo-block="answer-card"
    >
      <h2 id="answer-card-heading">{heading}</h2>
      <p>{summary}</p>
      {highlights.length > 0 ? (
        <ul>
          {highlights.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
