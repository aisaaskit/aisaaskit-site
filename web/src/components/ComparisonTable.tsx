import React from 'react'
import type { ComparisonRow } from '../data/landing.js'

export interface ComparisonTableProps {
  id?: string
  heading: string
  caption: string
  columns: readonly [string, string, string]
  rows: readonly ComparisonRow[]
}

export function ComparisonTable({
  id = 'comparison',
  heading,
  caption,
  columns,
  rows,
}: ComparisonTableProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      data-geo-block="comparison-table"
    >
      <h2 id={`${id}-heading`}>{heading}</h2>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.metric}>
              <th scope="row">{row.metric}</th>
              <td>{row.version}</td>
              <td>{row.purpose}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
