import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'

export function ProgressHero({ taken, total, percent, showAction }: { taken: number; total: number; percent: number; showAction?: boolean }) {
  return (
    <section className="progress-hero" aria-labelledby="today-progress">
      <div className="hero-content">
        <h2 id="today-progress">Today’s medication progress</h2>
        <p>{taken} of {total} doses taken today</p>
        {showAction && <Link className="hero-button" to="/today">View today’s plan</Link>}
      </div>
      <div className="progress-ring" style={{ '--progress': `${percent}%` } as CSSProperties} role="img" aria-label={`${percent}% complete`}>
        <span><strong>{percent}%</strong><small>COMPLETE</small></span>
      </div>
    </section>
  )
}
