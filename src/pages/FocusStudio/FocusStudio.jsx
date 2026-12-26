import { useEffect, useState } from 'react'
import { db } from '../../database/db'
import { repositories } from '../../database/repositories'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, EmptyState, Field } from '../../components/ui/Common'
import { finishTimer, getRunningElapsedMs, pauseTimer, resumeTimer } from '../../services/timer/calculations'
import { useRef } from 'react'

const TIMER_ID = 'active-focus'

export default function FocusStudio() {
  const [timer, setTimer] = useState(null)
  const [sessions, setSessions] = useState([])
  const [category, setCategory] = useState('Build')
  const [title, setTitle] = useState('')
  const [notes, setNotes] = useState('')
  const [now, setNow] = useState(Date.now())
  const finishingRef = useRef(false)

  async function load() {
    const activeTimer = await db.timerState.get(TIMER_ID)
    setTimer(activeTimer || null)
    if (activeTimer) setNotes(activeTimer.notes || '')
    setSessions(await repositories.focus.list())
  }

  useEffect(() => {
    load()
    const interval = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [])

  async function start() {
    if (finishingRef.current) return
    if (await db.timerState.get(TIMER_ID)) return
    const value = {
      id: TIMER_ID,
      challengeId: CHALLENGE.id,
      category,
      title: title.trim() || `${category} focus`,
      startedAt: new Date().toISOString(),
      pausedDurationMs: 0,
      pausedAt: null,
      status: 'Running',
      notes,
      createdAt: new Date().toISOString(),
    }
    await db.timerState.put(value)
    setTimer(value)
  }

  async function pause() {
    if (!timer || timer.status !== 'Running') return
    const value = pauseTimer(timer, Date.now())
    await db.timerState.put(value)
    setTimer(value)
  }

  async function resume() {
    if (!timer || timer.status !== 'Paused') return
    const value = resumeTimer(timer, Date.now())
    await db.timerState.put(value)
    setTimer(value)
  }

  async function updateTimerNotes(value) {
    setNotes(value)
    if (timer) await db.timerState.update(TIMER_ID, { notes: value })
  }

  async function finish() {
    if (!timer || finishingRef.current) return
    finishingRef.current = true
    try {
      const nowMs = Date.now()
      const calculated = finishTimer(timer, nowMs)
      const session = {
        id: crypto.randomUUID(),
        challengeId: CHALLENGE.id,
        category: timer.category,
        title: timer.title,
        startedAt: timer.startedAt,
        endedAt: new Date(nowMs).toISOString(),
        pausedDurationMs: calculated.pausedDurationMs,
        durationMs: calculated.durationMs,
        status: 'Completed',
        notes: notes.trim(),
        createdAt: new Date(nowMs).toISOString(),
      }
      await db.transaction('rw', db.focusSessions, db.timerState, async () => {
        if (!(await db.timerState.get(TIMER_ID))) return
        await db.focusSessions.put(session)
        await db.timerState.delete(TIMER_ID)
      })
      setTimer(null)
      setNotes('')
      await load()
    } finally {
      finishingRef.current = false
    }
  }

  function elapsed() {
    return getRunningElapsedMs(timer, now)
  }

  const seconds = Math.floor(elapsed() / 1000)
  const hours = String(Math.floor(seconds / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')

  return (
    <div className="page">
      <PageHeader eyebrow="Focus Studio" title="Measure real work." description="The timer counts elapsed running time and excludes pauses." />
      <div className="focus-layout">
        <section className="timer-panel">
          <div className="timer-status"><span className={timer?.status === 'Running' ? 'live-dot' : ''} />{timer?.status || 'Ready'}</div>
          <div className="timer-display">{hours}:{minutes}:{secs}</div>
          {!timer ? (
            <div className="timer-form">
              <Field label="Category"><select value={category} onChange={(event) => setCategory(event.target.value)}>{['Build','English','Discipline','Move'].map((item) => <option key={item}>{item}</option>)}</select></Field>
              <Field label="Session label"><input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What are you working on?" /></Field>
              <button className="primary-button" onClick={start}>Start session</button>
            </div>
          ) : (
            <div className="timer-controls">
              {timer.status === 'Running' ? <button className="secondary-button" onClick={pause}>Pause</button> : <button className="primary-button" onClick={resume}>Resume</button>}
              <button className="finish-button" onClick={finish}>Finish & save</button>
            </div>
          )}
          {timer && <Field label="Session notes"><textarea rows="3" value={notes} onChange={(event) => updateTimerNotes(event.target.value)} /></Field>}
        </section>
        <section className="history-panel">
          <div className="section-heading"><div><p className="eyebrow">HISTORY</p><h2>Completed sessions</h2></div></div>
          {sessions.filter((item) => item.status === 'Completed').length ? sessions.filter((item) => item.status === 'Completed').map((session) => (
            <div className="history-row" key={session.id}><div><strong>{session.title}</strong><small>{session.category} · {new Date(session.startedAt).toLocaleDateString()}</small></div><strong>{Math.round(session.durationMs / 60000)} min</strong></div>
          )) : <EmptyState title="No completed focus" text="Finish a timer to create your first real focus record." />}
        </section>
      </div>
    </div>
  )
}
