import React, { useCallback, useEffect, useRef, useState } from 'react'
import { deploy, evaluate, qa } from '../../../shared/builder.js'
import { trackSiteEvent } from '../lib/tracker.js'
import { ResultSpacer } from './ResultSpacer.js'

const STAGES = [
  {
    name: 'Discover',
    cmd: 'aisaaskit discover brief "invoice extractor" --json\naisaaskit discover domain invoicepilot.app --json',
    title: 'Validate demand before building',
    result: 'Demand brief & domain ready',
    label: 'Discovery signals',
    rows: [
      'Autocomplete & SERP checks',
      'HN, GitHub & Reddit pain mining',
      'RDAP domain availability',
    ],
  },
  {
    name: 'Init',
    cmd: 'aisaaskit project init my-app --template tool-first\ncd my-app\npnpm install',
    title: 'Create an AI SaaS app',
    result: 'my-app/ ready',
    label: 'my-app/',
    rows: [
      'server/index.ts (Hono + SEO)',
      'web/src/App.tsx (React 19 + Vite)',
      'aisaas.config.ts · Tailwind v4',
    ],
  },
  {
    name: 'Agent',
    cmd: 'aisaaskit project add agent --with-sandbox --sandbox-provider e2b --json\naisaaskit project verify --json',
    title: 'Add the agent and verify contracts',
    result: 'Agent routes wired',
    label: 'Generated files',
    rows: [
      'server/agent.ts (dynamic capabilities + billing)',
      'web/src/components/AgentChat.tsx',
      'tests/agent.eval.ts',
    ],
  },
  {
    name: 'Deploy',
    cmd: deploy,
    title: 'Review the plan and ship to sandbox',
    result: 'Sandbox build deployed',
    label: 'Release steps',
    rows: [
      'Check sandbox bindings',
      'Review commit & migrations',
      'Publish via deploy adapter',
    ],
  },
  {
    name: 'QA',
    cmd: qa,
    title: 'Walk the deployed pages',
    result: 'Walkthrough passed',
    label: 'Browser checks',
    rows: [
      'HTTP responses & CSP',
      'Desktop & mobile layouts',
      'R2 screenshot evidence',
    ],
  },
  {
    name: 'Eval',
    cmd: evaluate,
    title: 'Test agent behavior & canary gates',
    result: 'Eval passed · Canary caught',
    label: 'Regression suite',
    rows: [
      'Workspace write & read',
      'Pause for tool approval',
      'Catch a broken canary case',
    ],
  },
  {
    name: 'Growth',
    cmd: 'aisaaskit growth diagnose --project my-app --days 7 --env production --json\naisaaskit ai sandbox costs --project my-app --env production --json\naisaaskit qa seo --json',
    title: 'Diagnose funnels, sandbox costs & SEO',
    result: '8D diagnosis & unit economics ready',
    label: 'Growth & promotion',
    rows: [
      '8-dimension funnel diagnosis',
      'LLM vs. Sandbox compute cost split',
      '15 SEO/GEO static guards',
    ],
  },
] as const

const DURATION = 4200

export interface CliDemoProps {
  restartSignal?: number
}

export function CliDemo({ restartSignal = 0 }: CliDemoProps) {
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState(false)
  const [docHidden, setDocHidden] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)

  const sectionRef = useRef<HTMLElement | null>(null)
  const startedRef = useRef(false)
  const indexRef = useRef(0)
  const elapsedRef = useRef(0)
  const lastRef = useRef<number | undefined>(undefined)
  const copyTimerRef = useRef<number | null>(null)

  useEffect(() => {
    if (typeof document === 'undefined') return
    const onVis = () => setDocHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
    }
  }, [])

  useEffect(() => {
    indexRef.current = index
  }, [index])

  useEffect(() => {
    elapsedRef.current = elapsed
  }, [elapsed])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = () => {
      setReduced(mq.matches)
      if (mq.matches) {
        setPlaying(false)
        setElapsed(DURATION)
      }
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isVis = entry.intersectionRatio >= 0.35
        setVisible(isVis)
        if (isVis && !startedRef.current && !reduced) {
          startedRef.current = true
          setIndex(0)
          setElapsed(0)
          setPlaying(true)
        }
      },
      { threshold: [0.35] },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  useEffect(() => {
    if (restartSignal > 0) {
      startedRef.current = true
      setIndex(0)
      setElapsed(0)
      setPlaying(true)
    }
  }, [restartSignal])

  useEffect(() => {
    if (!playing || !visible || docHidden) {
      lastRef.current = undefined
      return
    }
    let frame = 0
    const tick = (now: number) => {
      const delta = now - (lastRef.current ?? now)
      lastRef.current = now
      const nextElapsed = Math.min(DURATION, elapsedRef.current + delta)
      if (nextElapsed < DURATION) {
        elapsedRef.current = nextElapsed
        setElapsed(nextElapsed)
        frame = window.requestAnimationFrame(tick)
      } else if (indexRef.current + 1 < STAGES.length) {
        indexRef.current += 1
        elapsedRef.current = 0
        setIndex(indexRef.current)
        setElapsed(0)
        frame = window.requestAnimationFrame(tick)
      } else {
        elapsedRef.current = DURATION
        setElapsed(DURATION)
        setPlaying(false)
      }
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [playing, visible, docHidden])

  const inspect = useCallback(() => {
    startedRef.current = true
    setElapsed(DURATION)
    setPlaying(false)
  }, [])

  const progressVal = index + elapsed / DURATION
  const done = index === STAGES.length - 1 && elapsed >= DURATION

  const handleTogglePlay = () => {
    startedRef.current = true
    if (!playing && done) {
      setIndex(0)
      setElapsed(0)
      setPlaying(true)
      return
    }
    setPlaying((p) => !p)
  }

  const handleCopy = async (stageIdx: number, cmd: string) => {
    inspect()
    try {
      await navigator.clipboard.writeText(cmd)
      setCopiedIdx(stageIdx)
      trackSiteEvent('export_copied', { label: `cli_demo_${STAGES[stageIdx].name}` })
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current)
      copyTimerRef.current = window.setTimeout(
        () => setCopiedIdx((c) => (c === stageIdx ? null : c)),
        1800,
      )
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  }

  const fraction = elapsed / DURATION
  const isPlayingActive = playing && visible

  return (
    <section
      ref={sectionRef}
      className={isPlayingActive ? 'pipeline playing' : 'pipeline'}
      id="cli-demo"
      aria-label="Interactive 7-stage delivery pipeline"
    >
      <div className="rail">
        <h2>Delivery pipeline</h2>
        <div className="options" role="group" aria-label="Select CLI stage">
          {STAGES.map(({ name }, i) => (
            <button
              key={name}
              type="button"
              aria-pressed={i === index}
              onClick={() => {
                startedRef.current = true
                setIndex(i)
                setElapsed(DURATION)
                setPlaying(false)
              }}
            >
              <small>0{i + 1}</small> {name}
            </button>
          ))}
        </div>
      </div>
      <div className="player">
        <div className="transport">
          <span>
            CLI demo <span className="separator">/</span> my-app
          </span>
          <button type="button" id="play-cli" onClick={handleTogglePlay}>
            {playing ? 'Pause' : done ? 'Replay' : 'Play'}
          </button>
        </div>
        <progress
          aria-label="CLI demo progress"
          max={STAGES.length}
          value={progressVal}
        />
        <div onFocus={inspect}>
          <ResultSpacer label="Pipeline command" minHeight="260px">
            {STAGES.map(({ cmd, title, label, rows, result }, i) => {
              const active = i === index
              const typing = active && !reduced && fraction < 0.45
              const working = active && !reduced && fraction < 0.8
              const typedPrefix = typing
                ? cmd.slice(0, Math.ceil((cmd.length * fraction) / 0.45))
                : ''
              const cls = [
                'terminal',
                typing ? 'typing' : '',
                working ? 'working' : '',
              ]
                .filter(Boolean)
                .join(' ')
              return (
                <div key={title} className={cls} aria-hidden={!active}>
                  <div className="shell">
                    <div className="shell-head">
                      <h3>{title}</h3>
                      <button
                        type="button"
                        data-copy=""
                        onClick={() => void handleCopy(i, cmd)}
                      >
                        {copiedIdx === i ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <pre tabIndex={0}>
                      <code>{cmd}</code>
                      <span aria-hidden="true">{typedPrefix}</span>
                    </pre>
                    <samp>{result}</samp>
                  </div>
                  <div className="effects">
                    <div>{label}</div>
                    <ul>
                      {rows.map((row, n) => {
                        const pending = active && !reduced && fraction < 0.46 + n * 0.12
                        return (
                          <li key={row} className={pending ? 'pending' : undefined}>
                            {row}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>
              )
            })}
          </ResultSpacer>
        </div>
      </div>
      <p className="demo-note">
        Simulated 7-stage closed loop. Run one command per line. Before deploying,{' '}
        <a href="/docs/evals">configure sandbox access and commit your changes</a>.
      </p>
    </section>
  )
}
