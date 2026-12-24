import React, { useEffect, useRef, useState } from 'react'
import { trackSiteEvent } from '../lib/tracker.js'

const DEFAULT_NOTE = 'Ready for review'

interface StreamEntry {
  id: string
  label: string
  stdout?: string
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))

export function TurnDemo() {
  const [running, setRunning] = useState(false)
  const [awaitingApproval, setAwaitingApproval] = useState(false)
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(DEFAULT_NOTE)
  const [started, setStarted] = useState(false)
  const [events, setEvents] = useState<StreamEntry[]>([])
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

  const runBtnRef = useRef<HTMLButtonElement | null>(null)
  const approveBtnRef = useRef<HTMLButtonElement | null>(null)
  const noteInputRef = useRef<HTMLInputElement | null>(null)
  const downloadUrlRef = useRef<string | null>(null)
  const mountedRef = useRef(true)
  const runSeqRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      runSeqRef.current += 1
      if (downloadUrlRef.current) URL.revokeObjectURL(downloadUrlRef.current)
    }
  }, [])

  const quoted = note.replaceAll("'", "'\\''")
  const command = `printf '%s\\n' '${quoted}' | tee outputs/report.txt`

  const handleRun = async () => {
    const seq = ++runSeqRef.current
    setRunning(true)
    if (downloadUrlRef.current) {
      URL.revokeObjectURL(downloadUrlRef.current)
      downloadUrlRef.current = null
    }
    setDownloadUrl(null)
    setNote(DEFAULT_NOTE)
    setEditing(false)
    setStarted(true)
    setEvents([{ id: '1', label: 'tool_input_available' }])
    trackSiteEvent('tool_started', { tool: 'turn_demo' })
    await wait(240)
    if (!mountedRef.current || runSeqRef.current !== seq) return
    setEvents((prev) => [...prev, { id: '2', label: 'tool_approval_requested' }])
    setAwaitingApproval(true)
    requestAnimationFrame(() => {
      approveBtnRef.current?.focus({ preventScroll: true })
    })
  }

  const handleEdit = () => {
    setEditing(true)
    requestAnimationFrame(() => {
      noteInputRef.current?.select()
      noteInputRef.current?.focus()
    })
  }

  const handleDeny = () => {
    setAwaitingApproval(false)
    setEditing(false)
    setEvents((prev) => [...prev, { id: '3', label: 'tool_execution_end · declined' }])
    setRunning(false)
    requestAnimationFrame(() => {
      runBtnRef.current?.focus({ preventScroll: true })
    })
  }

  const handleApprove = async () => {
    const seq = runSeqRef.current
    setAwaitingApproval(false)
    setEditing(false)
    setEvents((prev) => [
      ...prev,
      { id: '3', label: 'tool_execution_start' },
      { id: '4', label: 'tool_output_delta · stdout', stdout: '' },
    ])
    const value = note + '\n'
    let acc = ''
    for (const [chunk] of value.matchAll(/.{1,6}/gsu)) {
      if (!mountedRef.current || runSeqRef.current !== seq) return
      acc += chunk
      const snapshot = acc
      setEvents((prev) =>
        prev.map((item) => (item.id === '4' ? { ...item, stdout: snapshot } : item)),
      )
      await wait(95)
    }
    if (!mountedRef.current || runSeqRef.current !== seq) return
    setEvents((prev) => [
      ...prev,
      { id: '5', label: 'tool_execution_end' },
      { id: '6', label: 'file_created' },
    ])
    const blobUrl = URL.createObjectURL(new Blob([value], { type: 'text/plain' }))
    downloadUrlRef.current = blobUrl
    setDownloadUrl(blobUrl)
    trackSiteEvent('tool_generated', { tool: 'turn_demo' })
    setRunning(false)
    requestAnimationFrame(() => {
      runBtnRef.current?.focus({ preventScroll: true })
    })
  }

  return (
    <section id="turn" aria-labelledby="sample-title">
      <div className="demo-head">
        <div>
          <div className="eyebrow">Agent Protocol v2</div>
          <h2 id="sample-title">Review a tool call</h2>
          <p>Local simulation · No model or shell calls</p>
        </div>
        <button
          ref={runBtnRef}
          type="button"
          className="button blue"
          id="run"
          disabled={running}
          onClick={() => void handleRun()}
        >
          Run sample turn
        </button>
      </div>
      <div className="demo-body">
        <div className="demo-task">
          <div className="file">
            <span>bash_exec</span>
            <span id="risk" hidden={!awaitingApproval}>
              Medium risk
            </span>
          </div>
          <div className="task-body">
            <p>
              Write a short note to <code>outputs/report.txt</code>.
            </p>
            <code id="command">{command}</code>
            <label hidden={!editing} id="edit-label">
              Note text
              <input
                ref={noteInputRef}
                id="note"
                value={note}
                maxLength={64}
                required
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <div className="decisions" hidden={!awaitingApproval}>
              <button
                ref={approveBtnRef}
                type="button"
                id="approve"
                className="button dark"
                disabled={!note.trim()}
                onClick={() => void handleApprove()}
              >
                Approve
              </button>
              <button type="button" id="edit" className="button" onClick={handleEdit}>
                Edit
              </button>
              <button type="button" id="deny" className="button" onClick={handleDeny}>
                Deny
              </button>
            </div>
          </div>
        </div>
        <div className="stream" aria-live="polite">
          <span className="event-label">Event stream</span>
          <p id="ready" hidden={started}>
            Start a turn, inspect the arguments and decide whether the agent can
            write the file.
          </p>
          <ol id="events">
            {events.map((ev) => (
              <li key={ev.id}>
                {ev.label}
                {ev.stdout !== undefined ? <samp>{ev.stdout}</samp> : null}
              </li>
            ))}
          </ol>
          <a
            id="download"
            download="report.txt"
            href={downloadUrl ?? undefined}
            hidden={!downloadUrl}
          >
            ↓ report.txt
          </a>
        </div>
      </div>
    </section>
  )
}
