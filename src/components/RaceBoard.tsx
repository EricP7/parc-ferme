// A race weekend as a pit board: one fact per plate. Home shows the next race this way
// (always big, with the countdown plate in yellow); race detail uses it as its header.

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import type { Round } from '../data/calendar'
import { fanName } from '../data/circuits'
import { fmtCountdown, fmtDateRange, fmtTime, fmtWeekday, fmtWeekdayTime, shortGpName, teamColour } from '../lib/format'
import { CircuitMini } from './CircuitMap'
import { Flag } from './Flag'
import { Plate, UnitText } from './Plate'
import './RaceBoard.css'

export function Slot({ label, children, big, labelTone }: { label: ReactNode; children: ReactNode; big?: boolean; labelTone?: 'yellow' }) {
  return (
    <div className={`slot${big ? ' slot--big' : ''}`}>
      <span className={`plate plate--label slot__label${labelTone ? ` plate--${labelTone}` : ''}`}>{label}</span>
      {children}
    </div>
  )
}

const roundCode = (r: Round) =>
  r.isTesting ? 'Test' : `${r.round ? `R${r.round}` : '—'} · ${r.meeting.country_code}`

/** The live or next session's plates, shared by both variants. */
function FocusSlot({ round, now }: { round: Round; now: Date }) {
  const live = round.sessions.find((s) => s.state === 'live')
  if (live) {
    return (
      <Slot label={<><span className="live-dot" aria-hidden="true" />Live</>} big labelTone="yellow">
        <Plate tone="yellow" className="slot__value">{live.short}</Plate>
      </Slot>
    )
  }
  const next = round.sessions.find((s) => s.state === 'next')
  if (!next) return null
  const count = fmtCountdown(next.start, now)
  return (
    <Slot label={next.session.session_name === 'Race' ? 'In' : next.short} big>
      <Plate tone="yellow" className="slot__value" flipKey={count} label={`${next.session.session_name} in ${count}`}>
        <UnitText text={count} />
      </Plate>
    </Slot>
  )
}

function DayTracks({ round }: { round: Round }) {
  const hrs = (d: Date) => d.getHours() + d.getMinutes() / 60
  const sessions = round.sessions
  if (!sessions.length) return null
  const days = [...new Set(sessions.map((s) => s.start.toDateString()))]
  const lo = Math.max(0, Math.floor(Math.min(...sessions.map((s) => hrs(s.start)))) - 1)
  const hi = Math.min(24, Math.ceil(Math.max(...sessions.map((s) => hrs(s.start) + (s.end.getTime() - s.start.getTime()) / 3.6e6))) + 1)
  const span = Math.max(1, hi - lo)
  return (
    <div className="days">
      {days.map((day) => (
        <div key={day} className="days__row">
          <span className="days__label">{fmtWeekday(new Date(day))}</span>
          <span className="days__track">
            {sessions
              .filter((s) => s.start.toDateString() === day)
              .map((s) => {
                const left = ((hrs(s.start) - lo) / span) * 100
                const width = Math.max(7, ((s.end.getTime() - s.start.getTime()) / 3.6e6 / span) * 100)
                return (
                  <i key={s.session.session_key} className={`days__mark is-${s.state}`} style={{ left: `${left}%`, width: `${width}%` }}>
                    <b>
                      {s.short} <span>{fmtTime(s.start)}</span>
                    </b>
                  </i>
                )
              })}
          </span>
        </div>
      ))}
    </div>
  )
}

export function NextRaceBoard({ round, now }: { round: Round; now: Date }) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  return (
    <Link to={`/race/${m.meeting_key}`} className="board board--home" aria-label={`Next race: ${m.meeting_name}`}>
      <div className="board__head">
        <div className="board__title">
          <h2 className="board__name">{shortGpName(m.meeting_name)}</h2>
          <p className="board__meta">
            <Flag src={m.country_flag} country={m.country_name} />
            <span>{fanName(m.circuit_key, m.circuit_short_name)}</span>
            <span aria-hidden="true">·</span>
            <span>{fmtDateRange(round.start, round.end)}</span>
            {round.isSprint && <span className="tag">Sprint</span>}
          </p>
        </div>
        <CircuitMini circuitKey={m.circuit_key} year={m.year} />
      </div>
      <div className="board__slots">
        <Slot label="Rnd">
          <Plate className="slot__value">{roundCode(round)}</Plate>
        </Slot>
        {race && race.state !== 'live' && (
          <Slot label="Race">
            <Plate className="slot__value">{fmtWeekdayTime(race.start)}</Plate>
          </Slot>
        )}
        <FocusSlot round={round} now={now} />
      </div>
      <DayTracks round={round} />
      <p className="board__note">Local time</p>
    </Link>
  )
}

export function RaceHeaderBoard({
  round,
  now,
  winner,
  winnerDriver,
}: {
  round: Round
  now: Date
  winner?: SessionResult
  winnerDriver?: Driver
}) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  let state: ReactNode = null
  if (round.state === 'cancelled') {
    state = (
      <Slot label="Status">
        <Plate tone="muted" className="slot__value">Cancelled</Plate>
      </Slot>
    )
  } else if (round.state === 'completed') {
    state = winner ? (
      <Slot label="Win">
        <Plate className="slot__value" label={`Winner ${winnerDriver?.full_name ?? `#${winner.driver_number}`}`}>
          <span className="team-tab slot__tab" style={{ background: teamColour(winnerDriver?.team_colour) }} />
          {winnerDriver?.name_acronym ?? `#${winner.driver_number}`}
        </Plate>
      </Slot>
    ) : null
  } else if (round.state === 'next' || round.state === 'live') {
    state = <FocusSlot round={round} now={now} />
  } else if (race) {
    state = (
      <Slot label="Race">
        <Plate className="slot__value">{fmtWeekdayTime(race.start)}</Plate>
      </Slot>
    )
  }

  return (
    <header className={`board board--detail is-${round.state}`}>
      <div className="board__head">
        <div className="board__title">
          <h1 className="board__name">{m.meeting_name}</h1>
          <p className="board__meta">
            <Flag src={m.country_flag} country={m.country_name} />
            <span>
              {m.location}, {m.country_name}
            </span>
            {round.isSprint && <span className="tag">Sprint</span>}
          </p>
        </div>
      </div>
      <div className="board__slots">
        <Slot label="Rnd">
          <Plate className="slot__value">{roundCode(round)}</Plate>
        </Slot>
        <Slot label="Dates">
          <Plate className="slot__value">{fmtDateRange(round.start, round.end)}</Plate>
        </Slot>
        {state}
      </div>
    </header>
  )
}
