import React, { useEffect, useRef, useState } from 'react'
import { trackSiteEvent } from '../lib/tracker.js'

export interface CodeProps {
  code: string
  label?: string
  id?: string
}

export function Code({ code, label = 'Terminal', id }: CodeProps) {
  const [status, setStatus] = useState<'Copy' | 'Copied' | 'Selected'>('Copy')
  const [scrollable, setScrollable] = useState(false)
  const preRef = useRef<HTMLPreElement | null>(null)
  const codeRef = useRef<HTMLElement | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    const pre = preRef.current
    if (!pre || typeof ResizeObserver === 'undefined') return
    const update = () => {
      setScrollable(pre.scrollWidth - pre.scrollLeft - pre.clientWidth > 1)
    }
    const ro = new ResizeObserver(update)
    ro.observe(pre)
    pre.addEventListener('scroll', update, { passive: true })
    if (document.fonts?.ready) {
      void document.fonts.ready.then(update)
    }
    update()
    return () => {
      ro.disconnect()
      pre.removeEventListener('scroll', update)
    }
  }, [code])

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Copied')
      trackSiteEvent('export_copied', { label })
    } catch {
      if (codeRef.current) {
        window.getSelection()?.selectAllChildren(codeRef.current)
      }
      setStatus('Selected')
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setStatus('Copy'), 1800)
  }

  return (
    <div className="snippet" id={id}>
      <div className="file">
        <span>{label}</span>
        <button type="button" data-copy="" onClick={() => void handleCopy()}>
          {status}
        </button>
      </div>
      <pre ref={preRef} tabIndex={0} className={scrollable ? 'scrollable' : undefined}>
        <code ref={codeRef}>{code}</code>
      </pre>
    </div>
  )
}
