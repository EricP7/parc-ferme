import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { QueryStatus } from '../components/Status'
import { Flag, Ticket } from '../components/Ticket'
import { fmtDateRange } from '../lib/format'
import { useSeason } from '../season'
import './Calendar.css'

export function CalendarScreen() {
  const { season } = useSeason()
  const { calendar, winners, drivers, status, now } = useSeasonCalendar(season)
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

      {calendar && calendar.rounds.length === 0 && (
        <p className="empty">No races published for {season} yet.</p>
      )}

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
        <ol className="tickets">
          {calendar.rounds.map((r) => {
            const winner = winners.get(r.meeting.meeting_key)
            return (
              <li key={r.meeting.meeting_key}>
                <Ticket
                  ref={r === calendar.next ? nextRef : undefined}
                  round={r}
                  winner={winner}
                  winnerDriver={winner ? drivers.get(winner.driver_number) : undefined}
                  now={now}
                />
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
