// Weekend schedule as rows, in the reader's local time (24 h): day · stripe · session · start.
// The next or live session is the white pill with an orange stripe; finished sessions recede.

import type { WeekendSession } from '../data/calendar'
import { fmtCountdown, fmtTime, fmtWeekday } from '../lib/format'
import './Schedule.css'

export function Schedule({ sessions, now }: { sessions: WeekendSession[]; now: Date }) {
  if (!sessions.length) return <p className="empty">No sessions published yet.</p>
  return (
    <table className="table sched">
      <tbody>
        {sessions.map((s) => (
          <tr key={s.session.session_key} className={`is-${s.state}${s.state === 'next' || s.state === 'live' ? ' is-lead' : ''}`}>
            <td className="pos">{fmtWeekday(s.start).toUpperCase()}</td>
            <td className="sched__name">
              <span className="who">
                <span className="stripe" aria-hidden="true" />
                <span className="who__name">{s.session.session_name}</span>
                {s.state === 'live' && <span className="sched__flag is-live">Live</span>}
                {s.state === 'next' && <span className="sched__flag">in {fmtCountdown(s.start, now)}</span>}
                {s.state === 'cancelled' && <span className="sched__flag is-void">Void</span>}
              </span>
            </td>
            <td className="num">{fmtTime(s.start)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
