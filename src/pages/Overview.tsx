import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CircleCheck, Hourglass, Package, Pill, TriangleAlert } from 'lucide-react'
import { DoseList } from '../components/dashboard/DoseList'
import { ProgressHero } from '../components/dashboard/ProgressHero'
import type { Dose, TrackerData } from '../types/tracker'
import { daysBetween, formatDate, weekOf } from '../utils/dates'
import { dosesForDate, expirationStatus, summarizeDoses } from '../utils/tracker'

export function Overview({ data, today, hour, onToggle }: { data: TrackerData; today: string; hour: number; onToggle: (dose: Dose) => void }) {
  const [selectedDate, setSelectedDate] = useState('')
  const week = weekOf(today)
  const day = week.includes(selectedDate) ? selectedDate : today
  const todayDoses = dosesForDate(data.schedules, data.intakes, today)
  const activeDoses = day === today ? todayDoses : dosesForDate(data.schedules, data.intakes, day)
  const stats = summarizeDoses(todayDoses)
  const expiring = data.medicines.filter((medicine) => expirationStatus(medicine.expirationDate, today) === 'expiring-soon')
    .sort((first, second) => first.expirationDate.localeCompare(second.expirationDate))
  const greeting = hour < 12 ? 'Good morning!' : hour < 18 ? 'Good afternoon! Students' : 'Good evening!'
  const metrics = [
    { title: 'In inventory', value: data.medicines.length, Icon: Package, tone: 'blue' },
    { title: 'Taken today', value: stats.taken, Icon: CircleCheck, tone: 'green' },
    { title: 'Remaining today', value: stats.total - stats.taken, Icon: Hourglass, tone: 'orange' },
  ]

  return (
    <>
      <div className="page-heading">
        <h1>{greeting}</h1>
        <p>Here’s what’s on your medication plan today.</p>
      </div>
      <div className="dashboard-grid">
        <div className="dashboard-main">
          <ProgressHero {...stats} showAction />
          <div className="metric-grid" aria-label="Daily summary">
            {metrics.map(({ title, value, Icon, tone }) => (
              <section key={title} className="panel metric">
                <span className={`item-icon ${tone}`}><Icon size={20} /></span>
                <div><span>{title}</span><strong>{value}</strong></div>
              </section>
            ))}
          </div>
          <section className="panel schedule-panel">
            <div className="panel-header"><div><h2>{day === today ? 'Today’s schedule' : formatDate(day, { weekday: 'long', month: 'short', day: 'numeric' })}</h2>
              <p>{activeDoses.length} scheduled {activeDoses.length === 1 ? 'dose' : 'doses'}</p></div>
              <Link className="text-button" to="/today">Full plan</Link>
            </div>
            <DoseList doses={activeDoses} onToggle={day === today ? onToggle : undefined} compact />
          </section>
        </div>
        <div className="dashboard-side">
          <section className="panel week-panel">
            <div className="panel-header"><div><h2>This week</h2><p>{formatDate(week[0], { month: 'short', day: 'numeric' })} – {formatDate(week[6], { month: 'short', day: 'numeric' })}</p></div>
              <span className="item-icon blue"><CalendarDays size={20} /></span>
            </div>
            <div className="week-days" aria-label="Choose a day">
              {week.map((date) => (
                <button key={date} type="button" className="week-day" aria-pressed={day === date} aria-current={date === today ? 'date' : undefined}
                  aria-label={formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })} onClick={() => setSelectedDate(date)}>
                  <span>{formatDate(date, { weekday: 'short' }).slice(0, 2)}</span><strong>{Number(date.slice(-2))}</strong>
                </button>
              ))}
            </div>
            <div className="week-caption"><span /> Today</div>
          </section>
          <section className="panel expiry-panel">
            <div className="panel-header"><div><h2>Expiring soon</h2><p>Within the next 30 days</p></div>
              <span className="item-icon orange"><TriangleAlert size={19} /></span>
            </div>
            {expiring.length === 0 ? <p className="empty">No medicines are expiring soon.</p> : (
              <ul className="expiry-list">
                {expiring.slice(0, 3).map((medicine) => {
                  const days = daysBetween(today, medicine.expirationDate)
                  return <li key={medicine.id}><span className="item-icon small orange"><Pill size={17} /></span><div><strong>{medicine.name}</strong>
                    <span>{formatDate(medicine.expirationDate, { month: 'short', day: 'numeric', year: 'numeric' })}</span></div>
                    <span className="badge expiring-soon">{days === 0 ? 'Today' : `${days} ${days === 1 ? 'day' : 'days'}`}</span></li>
                })}
              </ul>
            )}
            <Link className="text-button panel-link" to="/inventory?status=expiring-soon">View inventory</Link>
          </section>
        </div>
      </div>
    </>
  )
}
