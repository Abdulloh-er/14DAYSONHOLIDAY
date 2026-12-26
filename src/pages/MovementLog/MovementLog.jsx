import { useEffect, useState } from 'react'
import { repositories } from '../../database/repositories'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, EmptyState, Field } from '../../components/ui/Common'
import { z } from 'zod'

export default function MovementLog() {
  const [sessions, setSessions] = useState([])
  const [activity, setActivity] = useState('Walking')
  const [duration, setDuration] = useState(30)
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')

  async function load() { setSessions(await repositories.movement.list()) }
  useEffect(() => { load() }, [])

  async function save(event) {
    event.preventDefault()
    const parsed = z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      activity: z.string().trim().min(1),
      durationMinutes: z.number().int().positive(),
      notes: z.string().max(5000),
    }).safeParse({
      date,
      activity,
      durationMinutes: Number(duration),
      notes: notes.trim(),
    })
    if (!parsed.success) return
    await repositories.movement.put({
      id: crypto.randomUUID(),
      challengeId: CHALLENGE.id,
      date: parsed.data.date,
      activity: parsed.data.activity,
      durationMinutes: parsed.data.durationMinutes,
      notes: parsed.data.notes,
      createdAt: new Date().toISOString(),
    })
    setNotes('')
    await load()
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Movement Log" title="Sustainable movement." description="Record activity, recovery, or rest. Rest days are valid." />
      <div className="content-grid">
        <section className="surface-panel">
          <p className="eyebrow">NEW RECORD</p>
          <form className="form-stack" onSubmit={save}>
            <Field label="Activity"><input value={activity} onChange={(event) => setActivity(event.target.value)} placeholder="Walking, cycling, stretching..." /></Field>
            <div className="field-row">
              <Field label="Date"><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></Field>
              <Field label="Duration (minutes)"><input type="number" min="1" value={duration} onChange={(event) => setDuration(event.target.value)} /></Field>
            </div>
            <Field label="Notes"><textarea rows="4" value={notes} onChange={(event) => setNotes(event.target.value)} /></Field>
            <button className="primary-button" type="submit">Save activity</button>
          </form>
        </section>
        <section className="history-panel">
          <div className="section-heading"><div><p className="eyebrow">ACTIVITY HISTORY</p><h2>{sessions.length} record{sessions.length === 1 ? '' : 's'}</h2></div></div>
          {sessions.length ? sessions.map((session) => (
            <div className="history-row" key={session.id}><div><strong>{session.activity}</strong><small>{session.date}{session.notes ? ` · ${session.notes}` : ''}</small></div><strong>{session.durationMinutes} min</strong></div>
          )) : <EmptyState title="No movement recorded" text="An activity or intentional rest day can be documented here." />}
        </section>
      </div>
    </div>
  )
}
