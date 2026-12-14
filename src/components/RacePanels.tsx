// A race weekend as race cards. Home leads with the yellow next-race card;
// race detail leads with the round and the race countdown (or the winner) as giant numbers.

import { Link } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import type { Round } from '../data/calendar'
import { seasonTicks } from '../data/seasonTicks'
import { fmtCountdown, fmtWeekdayTime, shortGpName, surname } from '../lib/format'
import { ChevronRightIcon } from './Icons'
import { Ticks } from './Ticks'
import './RacePanels.css'

const upper = (s: string) => s.toUpperCase()

/** The weekend's sessions as chips: done ✓, the next one in black, live with a dot. */
function SessionChips({ round }: { round: Round }) {
  return (
    <ol className="chips" aria-label="Weekend sessions">
      {round.sessions.map((s) => (
        <li key={s.session.session_key} className={`chip is-${s.state}`}>
          {s.state === 'live' && <i aria-hidden="true" />}
          {upper(s.short)}
          <span className="visually-hidden">
            {s.state === 'completed' ? ', done' : s.state === 'next' ? ', next' : s.state === 'live' ? ', live' : ''}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function NextRaceHero({ round, rounds, now }: { round: Round; rounds: Round[]; now: Date }) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  const live = round.sessions.find((s) => s.state === 'live')
  const t = seasonTicks(rounds, round)
  const raceLive = race?.state === 'live'
  const count = race && race.start > now ? upper(fmtCountdown(race.start, now)) : null

  return (
    <section className="hero next-hero" aria-label={`Next race: ${m.meeting_name}`}>
      <div className="hero__row">
        <h1 className="label">
          {round.state === 'live' ? 'This weekend' : 'Next race'} · {shortGpName(m.meeting_name)}
        </h1>
        {live ? (
          <span className="pill is-live">
            <i aria-hidden="true" />
            Live · {live.short}
          </span>
        ) : (
          <span className="pill">
            <i aria-hidden="true" />R{round.round}
          </span>
        )}
      </div>
      <div className="hero__big">
        <span className="huge" aria-label={count ? `Race in ${count}` : undefined}>
          {raceLive ? (
            'Race live'
          ) : count ? (
            <span key={count} className="tick">
              {count}
            </span>
          ) : (
            '—'
          )}
        </span>
        {race && (
          <span className="hero__side">
            <span className="label">Race start</span>
            <span className="mid">{upper(fmtWeekdayTime(race.start))}</span>
          </span>
        )}
      </div>
      <Ticks total={t.total} on={t.done} current={t.current} label={`Round ${round.round} of ${t.total}`} />
      {round.sessions.length > 0 && <SessionChips round={round} />}
      <Link to={`/race/${m.meeting_key}`} className="btn-black">
        Race details <ChevronRightIcon />
      </Link>
    </section>
  )
}

/**
 * Race detail lead: ROUND 11/23 on the left; on the right the race countdown, LIVE,
 * the winner, or CANCELLED.
 */
export function RaceHero({
  round,
  total,
  now,
  winner,
  winnerDriver,
}: {
  round: Round
  total: number
  now: Date
  winner?: SessionResult
  winnerDriver?: Driver
}) {
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  const live = round.sessions.find((s) => s.state === 'live')
  let rightLabel = ''
  let right = ''
  if (round.state === 'cancelled') {
    rightLabel = 'Status'
    right = 'Cancelled'
  } else if (live) {
    rightLabel = 'Live now'
    right = live.short
  } else if (round.state === 'completed') {
    rightLabel = 'Winner'
    right = winner ? (winnerDriver ? surname(winnerDriver.last_name) : `#${winner.driver_number}`) : '—'
  } else if (race && race.start > now) {
    rightLabel = 'Race in'
    right = fmtCountdown(race.start, now)
  }

  return (
    <section className="race-hero">
      <div>
        <span className="race-hero__label">{round.isTesting ? 'Pre-season' : 'Round'}</span>
        <span className="giant">
          {round.isTesting ? (
            'Test'
          ) : (
            <>
              <span className="accent">{round.round ?? '—'}</span>
              <span className="giant__of">/{total}</span>
            </>
          )}
        </span>
      </div>
      {right && (
        <div className="race-hero__right">
          <span className="race-hero__label">{rightLabel}</span>
          <span className={`giant giant--side${round.state === 'cancelled' ? ' is-void' : ''}`}>
            <span key={right} className="tick">
              {upper(right)}
            </span>
          </span>
        </div>
      )}
    </section>
  )
}
