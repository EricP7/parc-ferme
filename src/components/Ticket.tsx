// One race weekend as a ticket. Used by the Calendar (and Home in phase 4).

import { forwardRef } from 'react'
import { Link } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import type { Round } from '../data/calendar'
import { fmtCountdown, fmtDateRange, fmtWeekdayTime, shortGpName, teamColour } from '../lib/format'
import './Ticket.css'

export function Flag({ src, country }: { src: string | null; country: string }) {
  if (!src) return null
  return <img className="flag" src={src} alt={country} width={24} height={16} loading="lazy" />
}

interface Props {
  round: Round
  winner?: SessionResult
  winnerDriver?: Driver
  now: Date
}

function Stub({ round, winner, winnerDriver, now }: Props) {
  switch (round.state) {
    case 'cancelled':
      return <span className="stamp">VOID</span>
    case 'completed':
      return (
        <>
          <span className="punch" aria-hidden="true" />
          <span className="stub__label">Winner</span>
          {winner ? (
            <span className="stub__value">
              <span className="swatch" style={{ background: teamColour(winnerDriver?.team_colour) }} />
              {winnerDriver?.name_acronym ?? `#${winner.driver_number}`}
            </span>
          ) : (
            <span className="stub__value">—</span>
          )}
        </>
      )
    case 'live': {
      const current = round.sessions.find((s) => s.state === 'live')
      const nextUp = round.sessions.find((s) => s.state === 'next')
      return (
        <>
          <span className="stub__label">{current ? 'Live' : 'This weekend'}</span>
          <span className="stub__value">
            {current && <span className="live-dot" aria-hidden="true" />}
            {current ? current.short : nextUp?.short}
          </span>
          {!current && nextUp && <span className="stub__sub">in {fmtCountdown(nextUp.start, now)}</span>}
        </>
      )
    }
    case 'next': {
      const first = round.sessions.find((s) => s.state === 'next') ?? round.sessions[0]
      return (
        <>
          <span className="stub__label">Next</span>
          <span className="stub__value">{first ? fmtCountdown(first.start, now) : '—'}</span>
          {first && <span className="stub__sub">{first.short}</span>}
        </>
      )
    }
    default: {
      const race = round.sessions.find((s) => s.session.session_name === 'Race')
      return (
        <>
          <span className="stub__label">Race</span>
          <span className="stub__sub">{race ? fmtWeekdayTime(race.start) : '—'}</span>
        </>
      )
    }
  }
}

export const Ticket = forwardRef<HTMLAnchorElement, Props>(function Ticket(props, ref) {
  const { round } = props
  const m = round.meeting
  const label =
    round.state === 'cancelled'
      ? `${m.meeting_name}, cancelled`
      : `${round.round ? `Round ${round.round}, ` : ''}${m.meeting_name}`

  return (
    <Link
      ref={ref}
      to={`/race/${m.meeting_key}`}
      className={`ticket ticket--${round.state}`}
      aria-label={label}
    >
      <div className="ticket__main">
        <span className={`ticket__round${round.round ? '' : ' ticket__round--none'}`} aria-hidden="true">
          {round.round ? String(round.round).padStart(2, '0') : '—'}
        </span>
        <div className="ticket__body">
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
        </div>
      </div>
      <div className="ticket__stub">
        <Stub {...props} />
      </div>
    </Link>
  )
})
