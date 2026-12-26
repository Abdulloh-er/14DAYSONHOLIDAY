import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { repositories } from '../../database/repositories'
import { PageHeader, EmptyState } from '../../components/ui/Common'

export default function Analytics() {
  const [missions, setMissions] = useState([])
  const [focus, setFocus] = useState([])
  const [speaking, setSpeaking] = useState([])
  const [movement, setMovement] = useState([])

  useEffect(() => {
    Promise.all([repositories.missions.list(), repositories.focus.list(), repositories.speaking.list(), repositories.movement.list()])
      .then(([m, f, s, v]) => { setMissions(m); setFocus(f); setSpeaking(s); setMovement(v) })
  }, [])

  const completedMissions = missions.filter((item) => item.status === 'Completed').length
  const completedFocus = focus.filter((item) => item.status === 'Completed')
  const focusData = [{ name: 'Build', value: completedFocus.filter((item) => item.category === 'Build').reduce((sum, item) => sum + item.durationMs / 60000, 0) },
    { name: 'English', value: completedFocus.filter((item) => item.category === 'English').reduce((sum, item) => sum + item.durationMs / 60000, 0) },
    { name: 'Discipline', value: completedFocus.filter((item) => item.category === 'Discipline').reduce((sum, item) => sum + item.durationMs / 60000, 0) },
    { name: 'Move', value: completedFocus.filter((item) => item.category === 'Move').reduce((sum, item) => sum + item.durationMs / 60000, 0) }]
  const colors = ['#4169E1', '#4F8A70', '#B58A43', '#697586']
  const hasData = completedMissions > 0 || completedFocus.length > 0 || speaking.length > 0 || movement.length > 0

  return (
    <div className="page">
      <PageHeader eyebrow="Analytics" title="Evidence in context." description="Every metric is calculated from records stored locally." />
      {hasData ? (
        <div className="analytics-grid">
          <section className="chart-panel"><p className="eyebrow">MISSION COMPLETION</p><div className="big-stat">{completedMissions}<span>/14</span></div><div className="progress-track"><span style={{ width: `${completedMissions / 14 * 100}%` }} /></div></section>
          <section className="chart-panel"><p className="eyebrow">FOCUS BY CATEGORY</p><div className="chart-height">{completedFocus.length ? <ResponsiveContainer><BarChart data={focusData}><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="value" fill="#4169E1" radius={[2,2,0,0]} /></BarChart></ResponsiveContainer> : <EmptyState title="No completed focus" text="Completed timers only." />}</div></section>
          <section className="chart-panel"><p className="eyebrow">PRACTICE MIX</p><div className="chart-height">{speaking.length || movement.length ? <ResponsiveContainer><PieChart><Pie data={[{name:'Speaking',value:speaking.length},{name:'Movement',value:movement.length}]} dataKey="value" nameKey="name" outerRadius={82}>{[0,1].map((item) => <Cell key={item} fill={colors[item]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <EmptyState title="No practice records" text="Speaking and movement records will appear here." />}</div></section>
        </div>
      ) : <EmptyState title="Nothing to calculate" text="Complete missions, timers, speaking, or movement sessions to create honest analytics." />}
    </div>
  )
}
