import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { repositories } from '../../database/repositories'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, EmptyState } from '../../components/ui/Common'

export default function Overview() {
  const [missions, setMissions] = useState([])
  const [focus, setFocus] = useState([])
  const [speaking, setSpeaking] = useState([])
  const [movement, setMovement] = useState([])

  useEffect(() => {
    Promise.all([
      repositories.missions.list(),
      repositories.focus.list(),
      repositories.speaking.list(),
      repositories.movement.list(),
    ]).then(([m, f, s, v]) => {
      setMissions(m); setFocus(f); setSpeaking(s); setMovement(v)
    })
  }, [])

  const now = new Date()
  const formatJakartaDate = (date) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date)
    const values = Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]))
    return `${values.year}-${values.month}-${values.day}`
  }
  const toUtcDay = (dateString) => {
    const [year, month, day] = dateString.split('-').map(Number)
    return Date.UTC(year, month - 1, day)
  }
  const jakartaToday = formatJakartaDate(now)
  const challengeDay = Math.max(1, Math.min(14, Math.floor((toUtcDay(jakartaToday) - toUtcDay(CHALLENGE.startDate)) / 86400000) + 1))
  const remaining = Math.max(0, Math.floor((toUtcDay(CHALLENGE.endDate) - toUtcDay(jakartaToday)) / 86400000))
  const completed = missions.filter((item) => item.status === 'Completed').length
  const completedFocus = focus.filter((item) => item.status === 'Completed')
  const focusMinutes = Math.round(completedFocus.reduce((sum, item) => sum + (item.durationMs || 0), 0) / 60000)

  return (
    <div className="page">
      <PageHeader eyebrow="Challenge overview" title="Your 14-day proof." description="Real records, intentional action, and no invented progress." />
      <section className="overview-hero">
        <div>
          <p className="eyebrow">CHALLENGE DAY</p>
          <div className="day-number">{challengeDay}<span>/14</span></div>
          <p>{remaining} day{remaining === 1 ? '' : 's'} remaining</p>
        </div>
        <div className="challenge-progress">
          <div className="progress-label"><span>Challenge progress</span><strong>{completed}/14 missions</strong></div>
          <div className="progress-track"><span style={{ width: `${completed / 14 * 100}%` }} /></div>
          <div className="metric-row">
            <div><strong>{focusMinutes}</strong><span>completed focus min</span></div>
            <div><strong>{speaking.length}</strong><span>speaking sessions</span></div>
            <div><strong>{movement.length}</strong><span>movement records</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div><p className="eyebrow">TODAY</p><h2>Priority actions</h2></div>
          <Link className="text-link" to="/missions">Open mission control</Link>
        </div>
        {missions.length ? (
          <div className="priority-list">
            {missions.slice(challengeDay - 1, challengeDay + 2).map((mission) => (
              <Link className="priority-row" key={mission.id} to="/missions">
                <span className="day-index">{String(mission.dayNumber).padStart(2, '0')}</span>
                <div><strong>{mission.title}</strong><small>{mission.objective}</small></div>
                <span className={`status status-${mission.status.toLowerCase().replace(' ', '-')}`}>{mission.status}</span>
              </Link>
            ))}
          </div>
        ) : <EmptyState title="No mission records" text="The 14-day mission plan will appear here." />}
      </section>

      <section className="quick-actions">
        <Link to="/focus"><strong>Start focus</strong><span>Measure actual work time</span></Link>
        <Link to="/speaking"><strong>Record speaking</strong><span>Capture an honest practice session</span></Link>
        <Link to="/movement"><strong>Log movement</strong><span>Include activity or a rest day</span></Link>
      </section>
    </div>
  )
}
