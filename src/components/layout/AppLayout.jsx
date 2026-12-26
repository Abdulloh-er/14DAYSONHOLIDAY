import { NavLink, Outlet } from 'react-router-dom'
import {
  Activity, BarChart3, Boxes, ClipboardCheck, Clock3,
  FileText, LayoutDashboard, Menu, Move, Settings, X,
} from 'lucide-react'
import { useState } from 'react'

const nav = [
  ['Overview', '/overview', LayoutDashboard],
  ['Mission Control', '/missions', ClipboardCheck],
  ['Focus Studio', '/focus', Clock3],
  ['Build Lab', '/build', Boxes],
  ['Speaking Lab', '/speaking', Activity],
  ['Movement Log', '/movement', Move],
  ['Evidence Vault', '/evidence', FileText],
  ['Analytics', '/analytics', BarChart3],
  ['Final Report', '/report', FileText],
  ['Settings', '/settings', Settings],
]

export default function AppLayout() {
  const [open, setOpen] = useState(false)

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <span className="brand-mark">14</span>
          <div>
            <strong>PROJECT 14</strong>
            <small>14 DAYS / ONE PROOF</small>
          </div>
        </div>
        <button className="icon-button sidebar-close" onClick={() => setOpen(false)} aria-label="Close navigation">
          <X size={18} />
        </button>
        <nav aria-label="Primary navigation">
          {nav.map(([label, to, Icon]) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span>Challenge</span>
          <strong>Dec 26, 2026 — Jan 8, 2027</strong>
        </div>
      </aside>
      {open && <button className="backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <main>
        <header className="mobile-header">
          <button className="icon-button" onClick={() => setOpen(true)} aria-label="Open navigation">
            <Menu size={20} />
          </button>
          <strong>PROJECT 14</strong>
        </header>
        <Outlet />
      </main>
    </div>
  )
}
