import React from 'react'

export interface ResultSpacerProps {
  id?: string
  minHeight?: string
  label?: string
  className?: string
  children: React.ReactNode
}

export function ResultSpacer({
  id = 'result-region',
  minHeight = '240px',
  label = 'Analysis result',
  className,
  children,
}: ResultSpacerProps) {
  return (
    <div
      id={id}
      className={className ? `result-spacer ${className}` : 'result-spacer'}
      data-result-spacer="true"
      aria-label={label}
      aria-live="polite"
      data-min-height={minHeight}
    >
      {children}
    </div>
  )
}
