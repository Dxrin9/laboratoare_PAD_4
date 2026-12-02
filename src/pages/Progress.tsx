import { useState } from 'react'
import { CalendarDays, ChartNoAxesColumnIncreasing, Check, ChevronLeft, ChevronRight, ListChecks, Target } from 'lucide-react'
import type { TrackerData } from '../types/tracker'
import { addDays, formatDate, formatTime, weekOf } from '../utils/dates'
import { dosesForDate, summarizeDoses } from '../utils/tracker'

export function Progress({ data, today }: { data: TrackerData; today: string }) {
  const [offset, setOffset] = useState(0)
  const week = weekOf(addDays(today, offset * 7))
  const dosesByDate = week.map((date) => ({ date, doses: date <= today ? dosesForDate(data.schedules, data.intakes, date) : [] }))
  const summary = summarizeDoses(dosesByDate.flatMap(({ doses }) => doses))
  const history = data.intakes.filter(({ date }) => week.includes(date) && date <= today)
    .sort((first, second) => second.date.localeCompare(first.date) || second.time.localeCompare(first.time))
  const metrics = [
    { title: 'Adherence', value: `${summary.percent}%`, Icon: Target, tone: 'blue' },
    { title: 'Doses taken', value: summary.taken, Icon: Check, tone: 'green' },
    { title: 'Doses scheduled', value: summary.total, Icon: ListChecks, tone: 'purple' },
  ]

  return (
    <>
      <div className="page-heading"><h1>Progress</h1><p>Review your weekly adherence and recorded doses.</p></div>
      <div className="metric-grid progress-metrics" aria-label="Weekly summary">
        {metrics.map(({ title, value, Icon, tone }) => (
          <section className="panel metric" key={title}><span className={`item-icon ${tone}`}><Icon size={20} /></span><div><span>{title}</span><strong>{value}</strong></div></section>
        ))}
      </div>
      <section className="panel chart-panel">
        <div className="panel-header"><div className="period-heading"><span className="item-icon blue"><ChartNoAxesColumnIncreasing size={21} /></span>
          <div><h2>Weekly adherence</h2><p>{formatDate(week[0], { month: 'short', day: 'numeric' })} – {formatDate(week[6], { month: 'short', day: 'numeric' })}</p></div></div>
          <div className="week-controls">
            <button type="button" className="icon-button" aria-label="Previous week" onClick={() => setOffset(offset - 1)}><ChevronLeft size={20} /></button>
            <button type="button" className="icon-button" aria-label="Next week" disabled={offset === 0} onClick={() => setOffset(offset + 1)}><ChevronRight size={20} /></button>
          </div>
        </div>
        <ul className="weekly-chart" aria-label="Adherence by day">
          {dosesByDate.map(({ date, doses }) => {
            const { total, taken, percent } = summarizeDoses(doses)
            return <li key={date}>
              <span className="sr-only">{formatDate(date, { weekday: 'long' })} {date > today ? 'Upcoming' : total ? `${taken} of ${total} doses taken` : 'No doses scheduled'}</span>
              <span className="chart-value" aria-hidden="true">{total ? `${percent}%` : '—'}</span>
              <div aria-hidden="true" className="chart-track"><span style={{ height: `${percent}%` }} /></div>
              <span className="chart-day" aria-hidden="true">{formatDate(date, { weekday: 'short' })}</span>
            </li>
          })}
        </ul>
      </section>
      <section className="panel schedule-panel section-stack">
        <div className="panel-header"><div className="period-heading"><span className="item-icon green"><CalendarDays size={20} /></span>
          <div><h2>Intake history</h2><p>{history.length} recorded {history.length === 1 ? 'dose' : 'doses'} this week</p></div></div></div>
        {history.length === 0 ? <p className="empty">No doses have been recorded for this week.</p> : (
          <ul className="dose-list compact">
            {history.map(({ medicineId, name, dosage, date, time }) => (
              <li className="dose-row" key={`${medicineId}/${date}/${time}`}>
                <span className="item-icon green"><Check size={19} /></span>
                <div className="dose-detail"><strong>{name}</strong><span>{dosage}</span></div>
                <time className="dose-time" dateTime={`${date}T${time}`}>{formatDate(date, { month: 'short', day: 'numeric' })} · {formatTime(time)}</time>
                <span className="dose-button done read-only">Taken</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
