import { useEffect, useState } from 'react'
import { repositories } from '../../database/repositories'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, EmptyState, Field } from '../../components/ui/Common'
import { z } from 'zod'

const topics = [
  'My 14-day experiment', 'Why I started', 'A typical day', 'My biggest challenge',
  'A difficult lesson', 'My development process', 'How I build habits', 'What improved',
  'How I solve problems', 'My English goal', 'My portfolio story', 'How I test ideas',
  'What I learned', 'My final presentation',
]

export default function SpeakingLab() {
  const [sessions, setSessions] = useState([])
  const [topic, setTopic] = useState(topics[0])
  const [duration, setDuration] = useState(10)
  const [confidence, setConfidence] = useState(3)
  const [fluency, setFluency] = useState(3)
  const [notes, setNotes] = useState('')

  async function load() { setSessions(await repositories.speaking.list()) }
  useEffect(() => { load() }, [])

  async function save(event) {
    event.preventDefault()
    const schema = z.object({
      topic: z.string().min(1),
      durationMs: z.number().int().positive(),
      confidence: z.number().int().min(1).max(5),
      fluencyRating: z.number().int().min(1).max(5),
      notes: z.string().max(5000),
    })
    const parsed = schema.safeParse({
      topic,
      durationMs: Math.max(1, Number(duration)) * 60000,
      confidence: Number(confidence),
      fluencyRating: Number(fluency),
      notes: notes.trim(),
    })
    if (!parsed.success) return
    await repositories.speaking.put({
      id: crypto.randomUUID(),
      challengeId: CHALLENGE.id,
      date: new Date().toISOString().slice(0, 10),
      topic: parsed.data.topic,
      durationMs: parsed.data.durationMs,
      confidence: parsed.data.confidence,
      fluencyRating: parsed.data.fluencyRating,
      expressions: '',
      notes: parsed.data.notes,
      evidenceIds: [],
      createdAt: new Date().toISOString(),
    })
    setNotes('')
    await load()
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Speaking Lab" title="Practice, then remember." description="Fourteen speaking topics. One honest session history." />
      <div className="content-grid">
        <section className="surface-panel">
          <p className="eyebrow">NEW SESSION</p>
          <form className="form-stack" onSubmit={save}>
            <Field label="Daily topic"><select value={topic} onChange={(event) => setTopic(event.target.value)}>{topics.map((item, index) => <option key={item} value={item}>{String(index + 1).padStart(2, '0')} — {item}</option>)}</select></Field>
            <div className="field-row">
              <Field label="Duration (minutes)"><input type="number" min="1" value={duration} onChange={(event) => setDuration(event.target.value)} /></Field>
              <Field label="Confidence 1–5"><input type="number" min="1" max="5" value={confidence} onChange={(event) => setConfidence(event.target.value)} /></Field>
              <Field label="Fluency 1–5"><input type="number" min="1" max="5" value={fluency} onChange={(event) => setFluency(event.target.value)} /></Field>
            </div>
            <Field label="Personal notes"><textarea rows="5" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="New expressions, difficult moments, or what improved." /></Field>
            <button className="primary-button" type="submit">Save speaking session</button>
          </form>
        </section>
        <section className="history-panel">
          <div className="section-heading"><div><p className="eyebrow">HISTORY</p><h2>{sessions.length} session{sessions.length === 1 ? '' : 's'}</h2></div></div>
          {sessions.length ? sessions.map((session) => (
            <div className="history-row" key={session.id}><div><strong>{session.topic}</strong><small>{session.date} · Confidence {session.confidence}/5 · Fluency {session.fluencyRating}/5</small></div><strong>{Math.round(session.durationMs / 60000)} min</strong></div>
          )) : <EmptyState title="No practice yet" text="A completed speaking session will appear only after you save it." />}
        </section>
      </div>
    </div>
  )
}
