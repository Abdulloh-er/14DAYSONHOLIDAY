import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/ui/Common'
import { repositories } from '../../database/repositories'

const statuses = ['Upcoming', 'In Progress', 'Completed', 'Missed']

export default function MissionControl() {
  const [missions, setMissions] = useState([])
  const [selected, setSelected] = useState(null)
  const [tasks, setTasks] = useState([])
  const [taskTitle, setTaskTitle] = useState('')

  async function load() {
    const items = await repositories.missions.list()
    setMissions(items)
  }

  useEffect(() => { load() }, [])

  async function selectMission(mission) {
    setSelected(mission)
    setTasks(await repositories.tasks.listByMission(mission.id))
  }

  async function updateMission(changes) {
    const nextChanges = { ...changes }
    if (changes.status === 'Completed') {
      nextChanges.completedAt = new Date().toISOString()
    } else if (changes.status) {
      nextChanges.completedAt = null
    }
    await repositories.missions.update(selected.id, nextChanges)
    await load()
    setSelected({ ...selected, ...nextChanges })
  }

  async function addTask(event) {
    event.preventDefault()
    if (!taskTitle.trim() || !selected) return
    await repositories.tasks.put({
      id: crypto.randomUUID(),
      missionId: selected.id,
      title: taskTitle.trim(),
      description: '',
      status: 'Open',
      priority: 'Normal',
      completedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
    setTaskTitle('')
    setTasks(await repositories.tasks.listByMission(selected.id))
  }

  async function toggleTask(task) {
    const status = task.status === 'Completed' ? 'Open' : 'Completed'
    await repositories.tasks.put({ ...task, status, completedAt: status === 'Completed' ? new Date().toISOString() : null, updatedAt: new Date().toISOString() })
    setTasks(await repositories.tasks.listByMission(selected.id))
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Mission Control" title="Fourteen intentional days." description="A missed day does not reset the challenge. Update history only with accurate information." />
      <div className="split-layout">
        <section className="timeline">
          {missions.map((mission) => (
            <button key={mission.id} className={`timeline-row ${selected?.id === mission.id ? 'selected' : ''}`} onClick={() => selectMission(mission)}>
              <span className="day-index">{String(mission.dayNumber).padStart(2, '0')}</span>
              <div><strong>{mission.title}</strong><small>{mission.date}</small></div>
              <span className={`status status-${mission.status.toLowerCase().replace(' ', '-')}`}>{mission.status}</span>
            </button>
          ))}
        </section>
        <section className="detail-panel">
          {selected ? (
            <>
              <p className="eyebrow">DAY {String(selected.dayNumber).padStart(2, '0')}</p>
              <h2>{selected.title}</h2>
              <p className="detail-objective">{selected.objective}</p>
              <label className="field"><span>Status</span>
                <select value={selected.status} onChange={(event) => updateMission({ status: event.target.value })}>
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </label>
              <label className="field"><span>Daily notes</span>
                <textarea rows="4" value={selected.notes || ''} onChange={(event) => setSelected({ ...selected, notes: event.target.value })} onBlur={(event) => updateMission({ notes: event.target.value })} />
              </label>
              <div className="task-heading"><h3>Supporting tasks</h3></div>
              {tasks.map((task) => (
                <button className="task-row" key={task.id} onClick={() => toggleTask(task)}>
                  <span className={`check ${task.status === 'Completed' ? 'checked' : ''}`}>{task.status === 'Completed' ? '✓' : ''}</span>
                  <span className={task.status === 'Completed' ? 'completed-text' : ''}>{task.title}</span>
                </button>
              ))}
              <form className="inline-form" onSubmit={addTask}>
                <input value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} placeholder="Add a supporting task" />
                <button type="submit">Add</button>
              </form>
            </>
          ) : <div className="empty-state"><p className="eyebrow">MISSION DETAIL</p><h3>Select a day</h3><p>Choose a mission to review tasks and record its outcome.</p></div>}
        </section>
      </div>
    </div>
  )
}
