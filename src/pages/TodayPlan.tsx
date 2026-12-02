import { CloudSun, Moon, Sun } from 'lucide-react'
import { DoseList } from '../components/dashboard/DoseList'
import { ProgressHero } from '../components/dashboard/ProgressHero'
import type { Dose, TrackerData } from '../types/tracker'
import { formatDate } from '../utils/dates'
import { dosesForDate, summarizeDoses } from '../utils/tracker'

const periods = [
  { title: 'Morning', from: '00:00', until: '12:00', Icon: Sun, tone: 'orange' },
  { title: 'Afternoon', from: '12:00', until: '17:00', Icon: CloudSun, tone: 'blue' },
  { title: 'Evening', from: '17:00', until: '24:00', Icon: Moon, tone: 'purple' },
]

export function TodayPlan({ data, today, onToggle }: { data: TrackerData; today: string; onToggle: (dose: Dose) => void }) {
  const doses = dosesForDate(data.schedules, data.intakes, today)
  return (
    <>
      <div className="page-heading"><h1>Today’s Plan</h1><p>{formatDate(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p></div>
      <ProgressHero {...summarizeDoses(doses)} />
      <div className="section-stack">
        {periods.map(({ title, from, until, Icon, tone }) => {
          const entries = doses.filter(({ time }) => from <= time && time < until)
          return <section className="panel schedule-panel" key={title}>
            <div className="panel-header"><div className="period-heading"><span className={`item-icon ${tone}`}><Icon size={21} /></span>
              <div><h2>{title}</h2><p>{entries.length} {entries.length === 1 ? 'dose' : 'doses'}</p></div></div></div>
            <DoseList doses={entries} onToggle={onToggle} compact />
          </section>
        })}
      </div>
    </>
  )
}
