import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Activity, CalendarDays, ChartNoAxesColumnIncreasing, LayoutGrid, Package, Pill, Plus } from 'lucide-react'
import { formatDate } from '../../utils/dates'

const pages = [
  { title: 'Overview', route: '/', Icon: LayoutGrid },
  { title: "Today’s Plan", route: '/today', Icon: CalendarDays },
  { title: 'Inventory', route: '/inventory', Icon: Package },
  { title: 'Progress', route: '/progress', Icon: ChartNoAxesColumnIncreasing },
]

export function Layout({ today, hasSamples, storageError, onAdd, onClear, children }: {
  today: string
  hasSamples: boolean
  storageError: boolean
  onAdd: () => void
  onClear: () => void
  children: ReactNode
}) {
  const { pathname } = useLocation()
  const page = pages.find(({ route }) => route === pathname) ?? pages[0]

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <NavLink className="brand" to="/">
          <span className="brand-icon"><Pill size={24} /></span>
          <span>Medicine<span className="brand-accent">Tracker</span></span>
        </NavLink>
        <nav aria-label="Main navigation">
          {pages.map(({ title, route, Icon }) => (
            <NavLink key={route} className="nav-link" to={route} end>
              <Icon size={20} />
              <span>{title}</span>
            </NavLink>
          ))}
        </nav>
        <footer className="sidebar-footer">
          {hasSamples && <button className="sample-button" onClick={onClear}>Remove sample data</button>}
          <span className="sidebar-note"><Activity size={17} /> Saved on this device</span>
        </footer>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <span className="current-page"><page.Icon size={19} /> {page.title}</span>
          <div className="topbar-actions">
            <time dateTime={today}><CalendarDays size={17} /> {formatDate(today, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</time>
            <button className="button primary" onClick={onAdd}><Plus size={19} /> Add medicine</button>
          </div>
        </header>
        <main id="main-content" className="page-content">
          {storageError && <p className="notice" role="alert">Changes could not be saved in this browser.</p>}
          {children}
          {hasSamples && <button className="sample-button mobile-sample" onClick={onClear}>Remove sample data</button>}
        </main>
      </div>
    </div>
  )
}
