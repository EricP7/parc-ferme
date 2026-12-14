// A race weekend as pit-wall panels. Home leads with the next race; race detail uses the header.

import { Link } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import type { Round } from '../data/calendar'
import { fanName } from '../data/circuits'
import { fmtCountdown, fmtDateRange, fmtWeekdayTime, surname, teamCode, teamColour } from '../lib/format'
import { CircuitMini } from './CircuitMap'
import { Flag } from './Flag'
import { Panel, Stripe } from './Panel'
import './RacePanels.css'

const rnd = (r: Round) => (r.isTesting ? 'Testing' : r.round ? `Round ${r.round}` : 'Round —')
const upper = (s: string) => s.toUpperCase()

/** The two readouts under a race name: race local time and the live / next countdown. */
function Readouts({ round, now }: { round: Round; now: Date }) {
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  const live = round.sessions.find((s) => s.state === 'live')
  const next = round.sessions.find((s) => s.state === 'next')
  const count = next ? fmtCountdown(next.start, now) : null
  return (
    <dl className="readouts">
      {race && (
        <div>
          <dt className="label">Race local</dt>
          <dd className="mono">{upper(fmtWeekdayTime(race.start))}</dd>
        </div>
      )}
      {live ? (
        <div>
          <dt className="label">
            <span className="live-dot" aria-hidden="true" /> Live
          </dt>
          <dd className="mono accent">{upper(live.short)}</dd>
        </div>
      ) : next && count ? (
        <div>
          <dt className="label">{next.session.session_name === 'Race' ? 'Countdown' : `To ${next.short}`}</dt>
          <dd className="mono accent" aria-label={`${next.session.session_name} in ${count}`}>
            <span key={count} className="tick">
              {count}
            </span>
          </dd>
        </div>
      ) : null}
    </dl>
  )
}

export function NextRacePanel({ round, now }: { round: Round; now: Date }) {
  const m = round.meeting
  return (
    <Panel
      title={round.sessions.some((s) => s.state === 'live') ? 'Live now' : 'Next race'}
      aside={<span className="accent">{upper(`${rnd(round)} · ${fmtDateRange(round.start, round.end)}`)}</span>}
      className="next"
    >
      <Link to={`/race/${m.meeting_key}`} className="next__body" aria-label={`${m.meeting_name}, details`}>
        <div className="next__info">
          <h1 className="next__name">{m.meeting_name.replace(/\s*Grand Prix$/i, ' GP')}</h1>
          <p className="next__where">
            <Flag src={m.country_flag} country={m.country_name} />
            {fanName(m.circuit_key, m.circuit_short_name)}
            {round.isSprint && <span className="tag">Sprint</span>}
          </p>
          <Readouts round={round} now={now} />
        </div>
        <CircuitMini circuitKey={m.circuit_key} year={m.year} />
      </Link>
    </Panel>
  )
}

export function RaceHeader({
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
  const code = round.isTesting ? 'TEST' : `R${round.round ?? '—'} · ${m.country_code}`
  return (
    <Panel
      title={code}
      titleAs="h2"
      aside={upper(fmtDateRange(round.start, round.end))}
      accent={round.state === 'next' || round.state === 'live'}
      className={`rhead is-${round.state}`}
    >
      <div className="rhead__body">
        <h1 className="rhead__name">{m.meeting_name}</h1>
        <p className="next__where">
          <Flag src={m.country_flag} country={m.country_name} />
          {m.location}, {m.country_name}
          {round.isSprint && <span className="tag">Sprint</span>}
        </p>
        {round.state === 'cancelled' ? (
          <p className="rhead__void mono">CANCELLED · NOT PART OF THE CHAMPIONSHIP</p>
        ) : round.state === 'completed' ? (
          winner && (
            <dl className="readouts">
              <div>
                <dt className="label">Winner</dt>
                <dd className="who">
                  <Stripe colour={teamColour(winnerDriver?.team_colour)} />
                  <span className="who__name">
                    {winnerDriver ? surname(winnerDriver.last_name) : `#${winner.driver_number}`}{' '}
                    <span className="who__code">{teamCode(winnerDriver?.team_name)}</span>
                  </span>
                </dd>
              </div>
            </dl>
          )
        ) : (
          <Readouts round={round} now={now} />
        )}
      </div>
    </Panel>
  )
}
