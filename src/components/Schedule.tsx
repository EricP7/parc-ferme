// Weekend schedule as a timing-screen table, in the reader's local time (24 h).
// The next or live session is the amber row; finished sessions recede.

import type { WeekendSession } from '../data/calendar'
import { fmtCountdown, fmtTime, fmtWeekday } from '../lib/format'
import './Schedule.css'

export function Schedule({ sessions, now }: { sessions: WeekendSession[]; now: Date }) {
  if (!sessions.length) return <p className="empty">No sessions published yet.</p>
  return (
    <table className="table sched">
      <thead>
        <tr>
          <th scope="col">Session</th>
          <th scope="col">Day</th>
          <th scope="col" className="num">
            Start
          </th>
        </tr>
      </thead>
      <tbody>
        {sessions.map((s) => (
          <tr key={s.session.session_key} className={`is-${s.state}${s.state === 'next' || s.state === 'live' ? ' is-lead' : ''}`}>
            <td className="lead">
              <span className="sched__name">
                {s.state === 'live' && <span className="live-dot" aria-hidden="true" />}
                {s.session.session_name}
                {s.state === 'live' && <span className="sched__flag">Live</span>}
                {s.state === 'next' && <span className="sched__flag mono">in {fmtCountdown(s.start, now)}</span>}
                {s.state === 'cancelled' && <span className="sched__flag">Void</span>}
              </span>
            </td>
            <td className="mono sched__day lead">{fmtWeekday(s.start)}</td>
            <td className="num lead">{fmtTime(s.start)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
