import { Check, Clock3, Pill } from 'lucide-react'
import type { Dose } from '../../types/tracker'
import { formatTime } from '../../utils/dates'

export function DoseList({ doses, onToggle, compact = false }: {
  doses: Dose[]
  onToggle?: (dose: Dose) => void
  compact?: boolean
}) {
  if (doses.length === 0) return <p className="empty">No doses scheduled for this day.</p>

  return (
    <ul className={compact ? 'dose-list compact' : 'dose-list'}>
      {doses.map((dose, index) => (
        <li className="dose-row" key={dose.id}>
          <span className={`item-icon tone-${index % 3}`}><Pill size={19} /></span>
          <div className="dose-detail"><strong>{dose.name}</strong><span>{dose.dosage}</span></div>
          <span className="dose-time"><Clock3 size={15} /> {formatTime(dose.time)}</span>
          {onToggle ? (
            <button className={`dose-button ${dose.taken ? 'done' : ''}`} type="button" onClick={() => onToggle(dose)}
              aria-label={`${dose.taken ? 'Undo taken dose for' : 'Mark taken:'} ${dose.name} at ${formatTime(dose.time)}`}>
              {dose.taken && <Check size={16} />} {dose.taken ? 'Taken' : 'Mark taken'}
            </button>
          ) : (
            <span className={`dose-button read-only ${dose.taken ? 'done' : ''}`}>{dose.taken && <Check size={16} />} {dose.taken ? 'Taken' : 'Scheduled'}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
