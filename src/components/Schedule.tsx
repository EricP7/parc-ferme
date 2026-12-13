// Weekend schedule in local time. Each row carries a bar drawn to true time
// scale on a shared hour axis, so the rhythm of the weekend reads at a glance.

import type { WeekendSession } from '../data/calendar'
import { fmtCountdown, fmtTime, fmtWeekday } from '../lib/format'
import './Schedule.css'

const hours = (d: Date) => d.getHours() + d.getMinutes() / 60

export function Schedule({ sessions, now }: { sessions: WeekendSession[]; now: Date }) {
  if (!sessions.length) return <p className="schedule__empty">No sessions published yet.</p>

  const starts = sessions.map((s) => hours(s.start))
  const ends = sessions.map((s) => {
    const sameDay = s.end.toDateString() === s.start.toDateString()
    return sameDay ? hours(s.end) : 24
  })
  const min = Math.max(0, Math.floor(Math.min(...starts)) - 1)
  const max = Math.min(24, Math.ceil(Math.max(...ends)) + 1)
  const span = Math.max(1, max - min)

  return (
    <ol className="schedule">
      {sessions.map((s, i) => {
        const newDay = i === 0 || s.start.toDateString() !== sessions[i - 1].start.toDateString()
        const left = ((starts[i] - min) / span) * 100
        const width = Math.max(2.5, ((ends[i] - starts[i]) / span) * 100)
        return (
          <li key={s.session.session_key} className={`schedule__row is-${s.state}${newDay ? ' is-new-day' : ''}`}>
            <span className="schedule__day">{newDay ? fmtWeekday(s.start) : ''}</span>
            <span className="schedule__time">{fmtTime(s.start)}</span>
            <span className="schedule__name">
              {s.session.session_name}
              {s.state === 'live' && <span className="schedule__flag">Live</span>}
              {s.state === 'next' && <span className="schedule__flag">in {fmtCountdown(s.start, now)}</span>}
              {s.state === 'cancelled' && <span className="schedule__flag schedule__flag--void">Void</span>}
            </span>
            <span className="schedule__track" aria-hidden="true">
              <span className="schedule__bar" style={{ left: `${left}%`, width: `${width}%` }} />
            </span>
          </li>
        )
      })}
    </ol>
  )
}
