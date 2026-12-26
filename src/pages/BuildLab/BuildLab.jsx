import { useEffect, useState } from 'react'
import { repositories } from '../../database/repositories'
import { CHALLENGE } from '../../config/challenge'
import { PageHeader, EmptyState, Field } from '../../components/ui/Common'

export default function BuildLab() {
  const [milestones, setMilestones] = useState([])
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState('Planned')
  const [description, setDescription] = useState('')

  async function load() { setMilestones(await repositories.milestones.list()) }
  useEffect(() => { load() }, [])

  async function save(event) {
    event.preventDefault()
    if (!title.trim()) return
    await repositories.milestones.put({
      id: crypto.randomUUID(), challengeId: CHALLENGE.id, title: title.trim(), description: description.trim(),
      status, dueDate: null, evidenceIds: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    })
    setTitle(''); setDescription(''); await load()
  }

  async function changeStatus(milestone, nextStatus) {
    await repositories.milestones.put({ ...milestone, status: nextStatus, updatedAt: new Date().toISOString() })
    await load()
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Build Lab" title="Build the proof." description="Track implementation milestones, evidence, and actual feature status." />
      <div className="content-grid">
        <section className="surface-panel">
          <p className="eyebrow">NEW MILESTONE</p>
          <form className="form-stack" onSubmit={save}>
            <Field label="Milestone title"><input value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
            <Field label="Status"><select value={status} onChange={(event) => setStatus(event.target.value)}>{['Planned','In Progress','Completed','Blocked'].map((item) => <option key={item}>{item}</option>)}</select></Field>
            <Field label="Description"><textarea rows="4" value={description} onChange={(event) => setDescription(event.target.value)} /></Field>
            <button className="primary-button" type="submit">Add milestone</button>
          </form>
        </section>
        <section className="history-panel">
          <div className="section-heading"><div><p className="eyebrow">DEVELOPMENT JOURNEY</p><h2>{milestones.length} milestone{milestones.length === 1 ? '' : 's'}</h2></div></div>
          {milestones.length ? milestones.map((item) => (
            <div className="milestone-row" key={item.id}>
              <div><strong>{item.title}</strong><small>{item.description || 'No description'}</small></div>
              <select value={item.status} onChange={(event) => changeStatus(item, event.target.value)}>{['Planned','In Progress','Completed','Blocked'].map((value) => <option key={value}>{value}</option>)}</select>
            </div>
          )) : <EmptyState title="No milestones" text="Create milestones to document the real development journey." />}
        </section>
      </div>
    </div>
  )
}
