import { useEffect, useState } from 'react'
import { repositories } from '../../database/repositories'
import { PageHeader, EmptyState } from '../../components/ui/Common'

export default function FinalReport() {
  const [missions, setMissions] = useState([])
  const [focus, setFocus] = useState([])
  const [speaking, setSpeaking] = useState([])
  const [movement, setMovement] = useState([])

  useEffect(() => {
    Promise.all([repositories.missions.list(), repositories.focus.list(), repositories.speaking.list(), repositories.movement.list()])
      .then(([m, f, s, v]) => { setMissions(m); setFocus(f); setSpeaking(s); setMovement(v) })
  }, [])

  const completed = missions.filter((item) => item.status === 'Completed')
  const focusMinutes = focus.filter((item) => item.status === 'Completed').reduce((sum, item) => sum + item.durationMs, 0) / 60000

  return (
    <div className="page report-page">
      <PageHeader eyebrow="Final Report" title="The proof is what happened." description="A factual summary of the 14-day experiment." />
      {completed.length || focus.length || speaking.length || movement.length ? (
        <article className="report">
          <header><p className="eyebrow">PROJECT 14</p><h2>14-day record</h2></header>
          <div className="report-grid">
            <div><strong>{completed.length}</strong><span>missions completed</span></div>
            <div><strong>{Math.round(focusMinutes)}</strong><span>focus minutes</span></div>
            <div><strong>{speaking.length}</strong><span>speaking sessions</span></div>
            <div><strong>{movement.length}</strong><span>movement records</span></div>
          </div>
          <section><h3>Completed missions</h3>{completed.length ? <ol>{completed.map((item) => <li key={item.id}>Day {item.dayNumber}: {item.title}</li>)}</ol> : <p>No missions completed yet.</p>}</section>
        </article>
      ) : <EmptyState title="The report is empty" text="This report will fill only from real completed records." />}
    </div>
  )
}
