import { forwardRef, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import { Flag } from '../components/Flag'
import { Plate, UnitText } from '../components/Plate'
import { QueryStatus } from '../components/Status'
import type { Round } from '../data/calendar'
import { fanName } from '../data/circuits'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { fmtCountdown, fmtDateRange, fmtWeekdayTime, shortGpName, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './Calendar.css'

function Side({ round, now }: { round: Round; now: Date }) {
  switch (round.state) {
    case 'cancelled':
      return <Plate tone="row" className="cal__side-plate is-muted">Cancelled</Plate>
    case 'live': {
      const live = round.sessions.find((s) => s.state === 'live')
      const next = round.sessions.find((s) => s.state === 'next')
      return live ? (
        <Plate tone="yellow" className="cal__side-plate" label={`${live.session.session_name} live`}>
          <span className="live-dot" aria-hidden="true" />
          &nbsp;{live.short}
        </Plate>
      ) : next ? (
        <Plate tone="yellow" className="cal__side-plate" flipKey={fmtCountdown(next.start, now)}>
          {next.short}&nbsp;<UnitText text={fmtCountdown(next.start, now)} />
        </Plate>
      ) : null
    }
    case 'next': {
      const first = round.sessions.find((s) => s.state === 'next') ?? round.sessions[0]
      if (!first) return null
      const count = fmtCountdown(first.start, now)
      return (
        <Plate tone="yellow" className="cal__side-plate" flipKey={count} label={`${first.session.session_name} in ${count}`}>
          <UnitText text={count} />
        </Plate>
      )
    }
    case 'upcoming': {
      const race = round.sessions.find((s) => s.session.session_name === 'Race')
      return race ? <span className="cal__side-text">{fmtWeekdayTime(race.start)}</span> : null
    }
    default:
      return null
  }
}

function Podium({ results, drivers }: { results: SessionResult[]; drivers: Map<number, Driver> }) {
  return (
    <ol className="cal__podium" aria-label="Podium">
      {results.map((r) => {
        const d = drivers.get(r.driver_number)
        return (
          <li key={r.driver_number} className={`cal__pod${r.position === 1 ? ' is-win' : ''}`}>
            <span className="cal__pod-pos">{r.position}</span>
            <span className="team-tab" style={{ background: teamColour(d?.team_colour) }} aria-hidden="true" />
            <span className="cal__pod-code" aria-label={d?.full_name}>
              {d?.name_acronym ?? `#${r.driver_number}`}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

const CalendarRow = forwardRef<
  HTMLAnchorElement,
  { round: Round; podium?: SessionResult[]; drivers: Map<number, Driver>; now: Date }
>(function CalendarRow({ round, podium, drivers, now }, ref) {
  const m = round.meeting
  const label = round.state === 'cancelled' ? `${m.meeting_name}, cancelled` : `${round.round ? `Round ${round.round}, ` : ''}${m.meeting_name}`
  return (
    <Link ref={ref} to={`/race/${m.meeting_key}`} className={`cal__row is-${round.state}`} aria-label={label}>
      <Plate tone={round.state === 'next' || round.state === 'live' ? 'yellow' : 'row'} className="cal__round">
        {round.round ? String(round.round) : '–'}
      </Plate>
      <div className="cal__body">
        <div className="cal__name">
          <Flag src={m.country_flag} country={m.country_name} />
          <span>{shortGpName(m.meeting_name)}</span>
          {round.isSprint && round.state !== 'cancelled' && <span className="tag">Sprint</span>}
        </div>
        <div className="cal__meta">
          {fanName(m.circuit_key, m.circuit_short_name)} · {fmtDateRange(round.start, round.end)}
        </div>
        {round.state === 'completed' && podium && podium.length > 0 && <Podium results={podium} drivers={drivers} />}
      </div>
      <div className="cal__side">
        <Side round={round} now={now} />
      </div>
    </Link>
  )
})

export function CalendarScreen() {
  const { season } = useSeason()
  const { calendar, podiums, drivers, status, now } = useSeasonCalendar(season)
  const nextRef = useRef<HTMLAnchorElement>(null)
  const scrolledFor = useRef<number | null>(null)

  // Bring the next race into view once per season, after the list first renders.
  useEffect(() => {
    if (!calendar?.next || scrolledFor.current === season) return
    scrolledFor.current = season
    nextRef.current?.scrollIntoView({ block: 'center' })
  }, [calendar, season])

  const roundsCount = calendar?.rounds.filter((r) => r.round).length ?? 0
  const sprints = calendar?.rounds.filter((r) => r.isSprint && r.state !== 'cancelled').length ?? 0

  return (
    <section className="calendar">
      <div className="screen-head">
        <h1 className="screen-title">Calendar</h1>
        {calendar && (
          <p className="screen-head__sub">
            {roundsCount} rounds · {sprints} sprints
          </p>
        )}
      </div>

      <QueryStatus state={status} what={`the ${season} calendar`} rows={6} />

      {calendar && calendar.rounds.length === 0 && <p className="empty">No races published for {season} yet.</p>}

      {calendar && calendar.testing.length > 0 && (
        <div className="testing" aria-label="Pre-season testing">
          {calendar.testing.map((t) => (
            <Link key={t.meeting.meeting_key} to={`/race/${t.meeting.meeting_key}`} className="testing__row">
              <Flag src={t.meeting.country_flag} country={t.meeting.country_name} />
              <span className="testing__name">{t.meeting.meeting_name}</span>
              <span className="testing__date">{fmtDateRange(t.start, t.end)}</span>
            </Link>
          ))}
        </div>
      )}

      {calendar && (
        <ol className="cal">
          {calendar.rounds.map((r) => (
            <li key={r.meeting.meeting_key}>
              <CalendarRow
                ref={r === calendar.next ? nextRef : undefined}
                round={r}
                podium={podiums.get(r.meeting.meeting_key)}
                drivers={drivers}
                now={now}
              />
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
