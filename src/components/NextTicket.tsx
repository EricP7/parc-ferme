// Home's lead: the next (or live) race weekend as a full ticket. The stub holds
// the countdown and a mini schedule drawn to true time scale.

import { Link } from 'react-router-dom'
import type { Round } from '../data/calendar'
import { fmtCountdown, fmtDateRange, fmtTime, fmtWeekday, shortGpName } from '../lib/format'
import { Flag } from './Ticket'
import './NextTicket.css'

export function NextTicket({ round, now }: { round: Round; now: Date }) {
  const m = round.meeting
  const live = round.sessions.find((s) => s.state === 'live')
  const next = round.sessions.find((s) => s.state === 'next')
  const focus = live ?? next

  // Mini schedule: one row per day on a shared local-hour axis, drawn to scale.
  const hrs = (d: Date) => d.getHours() + d.getMinutes() / 60
  const days = [...new Set(round.sessions.map((s) => s.start.toDateString()))]
  const lo = Math.max(0, Math.floor(Math.min(...round.sessions.map((s) => hrs(s.start)))) - 1)
  const hi = Math.min(24, Math.ceil(Math.max(...round.sessions.map((s) => hrs(s.start) + (s.end.getTime() - s.start.getTime()) / 3.6e6))) + 1)
  const span = Math.max(1, hi - lo)

  return (
    <Link to={`/race/${m.meeting_key}`} className={`ticket next-ticket ticket--${live ? 'live' : 'next'}`}>
      <div className="ticket__main next-ticket__main">
        <div className="ticket__name">
          <Flag src={m.country_flag} country={m.country_name} />
          <span>{shortGpName(m.meeting_name)}</span>
        </div>
        <div className="ticket__meta">
          <span>{m.circuit_short_name}</span>
          <span aria-hidden="true">·</span>
          <span>{fmtDateRange(round.start, round.end)}</span>
          {round.isSprint && <span className="tag">Sprint</span>}
        </div>
        <ol className="next-ticket__sessions">
          {round.sessions.map((s) => (
            <li key={s.session.session_key} className={`is-${s.state}`}>
              <span>{s.short}</span>
              <span>
                {fmtWeekday(s.start)} {fmtTime(s.start)}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <div className="ticket__stub next-ticket__stub">
        <span className="stub__label">{round.round ? `R${String(round.round).padStart(2, '0')}` : 'Next'}</span>
        <div className="next-ticket__count">
          {live ? (
            <span className="stub__value">
              <span className="live-dot" aria-hidden="true" />
              Live
            </span>
          ) : (
            <span className="stub__value next-ticket__big">{focus ? fmtCountdown(focus.start, now) : '—'}</span>
          )}
          {focus && <span className="stub__sub">{focus.short}</span>}
        </div>
        <div className="next-ticket__scale" aria-hidden="true">
          {days.map((day) => (
            <div key={day} className="next-ticket__day">
              <span>{fmtWeekday(new Date(day)).slice(0, 1)}</span>
              <span className="next-ticket__track">
                {round.sessions
                  .filter((s) => s.start.toDateString() === day)
                  .map((s) => (
                    <i
                      key={s.session.session_key}
                      className={`is-${s.state}`}
                      style={{
                        left: `${((hrs(s.start) - lo) / span) * 100}%`,
                        width: `${Math.max(10, ((s.end.getTime() - s.start.getTime()) / 3.6e6 / span) * 100)}%`,
                      }}
                    />
                  ))}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Link>
  )
}
