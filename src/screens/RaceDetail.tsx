// Race detail: ROUND 11/23 and the race countdown (or winner) as giant numbers; the circuit with
// S1–S3 sector times (fastest lap of whoever topped the shown session); lap record and distance;
// session tabs; the result with a lap-time chart of the top three; the weekend schedule.

import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import type { Driver } from '../api/types'
import { useQuery } from '../api/useQuery'
import { CircuitBlock, type SectorTimes } from '../components/CircuitMap'
import { LapTrace } from '../components/LapTrace'
import { Panel } from '../components/Panel'
import { RaceHero } from '../components/RacePanels'
import { Results } from '../components/Results'
import { Schedule } from '../components/Schedule'
import { QueryStatus, Skeleton } from '../components/Status'
import { isFinal, type Round, type WeekendSession } from '../data/calendar'
import { fanName } from '../data/circuits'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { useHeader } from '../lib/header'
import { fmtDateRange, surname } from '../lib/format'
import { useSeason } from '../season'
import './RaceDetail.css'

const RESULT_SESSIONS = /^(Practice [123]|Qualifying|Sprint Qualifying|Sprint Shootout|Sprint|Race)$/

/** Sessions with results, in weekend order (FP1 … Race). */
function resultSessions(round: Round): WeekendSession[] {
  return round.sessions.filter((s) => RESULT_SESSIONS.test(s.session.session_name) && (s.state === 'completed' || s.state === 'live'))
}

/** Title / subtitle for the header: "HUNGARIAN" / "GRAND PRIX". */
function splitName(name: string): [string, string] {
  const m = name.match(/^(.*?)\s*Grand Prix$/i)
  if (m) return [m[1], 'Grand Prix']
  const t = name.match(/^(.*?)\s*Testing$/i)
  if (t) return [t[1] || name, 'Testing']
  return [name, '']
}

/** The session's top three, the drivers in it, and P1's fastest-lap sector times. */
function useSessionTop(session: WeekendSession | undefined) {
  const key = session?.session.session_key
  const final = session ? isFinal(session.end) : false
  const results = useQuery(key != null ? queries.sessionResult(key, final) : null)
  const entry = useQuery(key != null ? queries.drivers(key) : null)
  const drivers = useMemo(() => new Map<number, Driver>((entry.data ?? []).map((d) => [d.driver_number, d])), [entry.data])
  const top = useMemo(
    () =>
      (results.data ?? [])
        .filter((r) => r.position != null && r.position <= 3)
        .sort((a, b) => a.position! - b.position!)
        .map((r) => r.driver_number),
    [results.data],
  )
  const laps = useQuery(key != null && top[0] != null ? queries.laps(key, top[0], final) : null)
  const sectors = useMemo<SectorTimes | null>(() => {
    const best = (laps.data ?? [])
      .filter((l) => l.lap_duration && l.duration_sector_1 && l.duration_sector_2 && l.duration_sector_3)
      .sort((a, b) => a.lap_duration! - b.lap_duration!)[0]
    if (!best || !session) return null
    const d = drivers.get(best.driver_number)
    return {
      times: [best.duration_sector_1!, best.duration_sector_2!, best.duration_sector_3!],
      note: `${d ? surname(d.last_name) : `#${best.driver_number}`}'s fastest lap, ${session.session.session_name}`,
    }
  }, [laps.data, drivers, session])
  return { top, drivers, sectors, ready: !!entry.data }
}

export function RaceDetailScreen() {
  const meetingKey = Number(useParams().meetingKey)
  const meetingQ = useQuery(Number.isFinite(meetingKey) ? queries.meeting(meetingKey) : null)
  const meeting = meetingQ.data?.[0]
  const year = meeting?.year
  const { season } = useSeason()
  const { calendar, winners, drivers, status, now } = useSeasonCalendar(year ?? season)
  const [tab, setTab] = useState<number | null>(null)

  const round = calendar ? [...calendar.rounds, ...calendar.testing].find((r) => r.meeting.meeting_key === meetingKey) : undefined
  const [title, sub] = splitName(meeting?.meeting_name ?? 'Race')
  useHeader({
    title,
    sub: sub || meeting?.location || '',
    back: '/calendar',
    right: round ? fmtDateRange(round.start, round.end).toUpperCase() : '',
  })

  const tabs = round ? resultSessions(round) : []
  // Default tab: the most recently finished result session.
  const latest = [...tabs].sort((a, b) => b.end.getTime() - a.end.getTime())[0]
  const active = tabs.find((t) => t.session.session_key === tab) ?? latest
  const top = useSessionTop(active)

  if (meetingQ.loading || (year && !calendar && !status.error)) {
    return (
      <section className="screen race">
        <Skeleton rows={6} />
      </section>
    )
  }

  if (!round) {
    return (
      <section className="screen race">
        {meetingQ.error || status.error ? (
          <QueryStatus state={meetingQ.error ? meetingQ : status} what="this race" />
        ) : (
          <div className="status-card">
            <p className="status-card__title">Race not found</p>
            <p className="status-card__body">This race isn't in the OpenF1 calendar.</p>
            <Link className="button" to="/calendar">
              Open calendar
            </Link>
          </div>
        )}
      </section>
    )
  }

  const m = round.meeting
  const winner = winners.get(m.meeting_key)
  const winnerDriver = winner ? drivers.get(winner.driver_number) : undefined
  const total = calendar?.rounds.filter((r) => r.round).length ?? 0

  return (
    <section className="screen race">
      <h1 className="visually-hidden">{m.meeting_name}</h1>
      <RaceHero round={round} total={total} now={now} winner={winner} winnerDriver={winnerDriver} />

      {!round.isTesting && (
        <CircuitBlock circuitKey={m.circuit_key} year={m.year} name={fanName(m.circuit_key, m.circuit_short_name)} sectors={top.sectors} />
      )}

      {tabs.length > 0 && active && (
        <>
          <div className="tabs" role="tablist" aria-label="Session">
            {tabs.map((t) => (
              <button
                key={t.session.session_key}
                role="tab"
                aria-selected={t === active}
                className="tabs__tab"
                onClick={() => setTab(t.session.session_key)}
              >
                {t.short}
              </button>
            ))}
          </div>
          <Panel key={active.session.session_key} title={active.session.session_name} className="race-result">
            {top.ready && top.top.length > 1 && <LapTrace session={active} numbers={top.top} drivers={top.drivers} />}
            <div role="tabpanel" aria-label={active.session.session_name}>
              <Results session={active} />
            </div>
          </Panel>
        </>
      )}

      <Panel title="Weekend" aside="Local time">
        <Schedule sessions={round.sessions} now={now} />
      </Panel>
    </section>
  )
}
