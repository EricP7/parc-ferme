import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import { useQuery } from '../api/useQuery'
import { Results } from '../components/Results'
import { Schedule } from '../components/Schedule'
import { QueryStatus, Skeleton } from '../components/Status'
import { CircuitPanel } from '../components/CircuitMap'
import { RaceHeaderBoard } from '../components/RaceBoard'
import type { Round, WeekendSession } from '../data/calendar'
import { fanName } from '../data/circuits'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { useSeason } from '../season'
import { BackButton } from './BackButton'
import './RaceDetail.css'

const RESULT_SESSIONS = /^(Practice [123]|Qualifying|Sprint Qualifying|Sprint Shootout|Sprint|Race)$/

/** Sessions with results, in weekend order (FP1 … Race). */
function resultSessions(round: Round): WeekendSession[] {
  return round.sessions.filter(
    (s) => RESULT_SESSIONS.test(s.session.session_name) && (s.state === 'completed' || s.state === 'live'),
  )
}

export function RaceDetailScreen() {
  const meetingKey = Number(useParams().meetingKey)
  const meetingQ = useQuery(Number.isFinite(meetingKey) ? queries.meeting(meetingKey) : null)
  const year = meetingQ.data?.[0]?.year
  const { season } = useSeason()
  const { calendar, winners, drivers, status, now } = useSeasonCalendar(year ?? season)
  const [tab, setTab] = useState<number | null>(null)

  const round = calendar
    ? [...calendar.rounds, ...calendar.testing].find((r) => r.meeting.meeting_key === meetingKey)
    : undefined

  if (meetingQ.loading || (year && !calendar && !status.error)) {
    return (
      <section className="race">
        <BackButton fallback="/calendar" />
        <Skeleton rows={6} />
      </section>
    )
  }

  if (!round) {
    return (
      <section className="race">
        <BackButton fallback="/calendar" />
        {meetingQ.error || status.error ? (
          <QueryStatus state={meetingQ.error ? meetingQ : status} what="this race" />
        ) : (
          <div className="status-card">
            <p className="status-card__title">Race not found</p>
            <p className="status-card__body">This race isn't in the OpenF1 calendar.</p>
            <Link className="button" to="/calendar" style={{ display: 'inline-grid', placeItems: 'center' }}>
              Open calendar
            </Link>
          </div>
        )}
      </section>
    )
  }

  const m = round.meeting
  const tabs = resultSessions(round)
  // Default tab: the most recently finished result session.
  const latest = [...tabs].sort((a, b) => b.end.getTime() - a.end.getTime())[0]
  const active = tabs.find((t) => t.session.session_key === tab) ?? latest
  const winner = winners.get(m.meeting_key)
  const winnerDriver = winner ? drivers.get(winner.driver_number) : undefined

  return (
    <section className="race">
      <BackButton fallback="/calendar" />

      <RaceHeaderBoard round={round} now={now} winner={winner} winnerDriver={winnerDriver} />

      {!round.isTesting && (
        <>
          <h2 className="section-title">Circuit</h2>
          <CircuitPanel
            circuitKey={m.circuit_key}
            year={m.year}
            name={fanName(m.circuit_key, m.circuit_short_name)}
            detail={fanName(m.circuit_key, m.circuit_short_name) === m.circuit_short_name ? m.location : `${m.circuit_short_name} · ${m.location}`}
          />
        </>
      )}

      <h2 className="section-title">Schedule</h2>
      <div className="panel">
        <Schedule sessions={round.sessions} now={now} />
        <p className="panel__note">Times in your local time zone.</p>
      </div>

      {tabs.length > 0 && active && (
        <>
          <h2 className="section-title">Results</h2>
          {tabs.length > 1 && (
            <div className="segmented" role="tablist" aria-label="Session">
              {tabs.map((t) => (
                <button
                  key={t.session.session_key}
                  role="tab"
                  aria-selected={t === active}
                  className="segmented__item"
                  onClick={() => setTab(t.session.session_key)}
                >
                  {t.short}
                </button>
              ))}
            </div>
          )}
          <div role="tabpanel" aria-label={active.session.session_name}>
            <Results key={active.session.session_key} session={active} />
          </div>
        </>
      )}

      {round.state === 'cancelled' && (
        <p className="race__note">This round was cancelled. It doesn't count toward the championship.</p>
      )}
    </section>
  )
}
