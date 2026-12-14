// Home adapts to the moment, as a stack of pit-wall panels:
// - next race (countdown, race local time, sector map), then its weekend schedule
// - the latest result: just after a session, that session; otherwise the last race
//   (lap-time traces of the top three over the P1–P3 table)
// - championship top three, drivers and teams
// Off-season or a past season: the season panel with both champions first.

import { useMemo } from 'react'
import { queries } from '../api/openf1'
import type { Driver } from '../api/types'
import { useQuery } from '../api/useQuery'
import { LapTrace } from '../components/LapTrace'
import { Panel, Stripe } from '../components/Panel'
import { NextRacePanel } from '../components/RacePanels'
import { Schedule } from '../components/Schedule'
import { QueryStatus } from '../components/Status'
import { isFinal, type Round, type WeekendSession } from '../data/calendar'
import { useStandings } from '../data/useStandings'
import { fmtDuration, fmtGap, fmtPoints, shortGpName, surname, teamCode, teamColour } from '../lib/format'
import { useSeason } from '../season'
import { DriverTable, TeamTable } from './Standings'
import './Home.css'

/** A Race/Sprint/Quali session that ended in the last 12 hours, newest first. */
const JUST_FINISHED_MS = 12 * 60 * 60 * 1000
const RESULT_SESSIONS = /^(Race|Sprint|Qualifying|Sprint Qualifying|Sprint Shootout)$/

function justFinished(rounds: Round[], now: Date): { round: Round; session: WeekendSession } | undefined {
  let best: { round: Round; session: WeekendSession } | undefined
  for (const round of rounds) {
    for (const s of round.sessions) {
      if (s.state !== 'completed' || !RESULT_SESSIONS.test(s.session.session_name)) continue
      if (now.getTime() - s.end.getTime() > JUST_FINISHED_MS) continue
      if (!best || s.end > best.session.end) best = { round, session: s }
    }
  }
  return best
}

const at = <T,>(v: T | T[] | null | undefined): T | null | undefined => (Array.isArray(v) ? v.filter((x) => x != null).at(-1) : v)

/** Top three of a session: lap-time traces above a P1–P3 table. */
function LatestResult({ title, round, session }: { title: string; round: Round; session: WeekendSession }) {
  const key = session.session.session_key
  const results = useQuery(queries.sessionResult(key, isFinal(session.end)))
  const entry = useQuery(queries.drivers(key))
  const drivers = useMemo(() => new Map<number, Driver>((entry.data ?? []).map((d) => [d.driver_number, d])), [entry.data])
  const top = useMemo(
    () => (results.data ?? []).filter((r) => r.position != null && r.position <= 3).sort((a, b) => a.position! - b.position!),
    [results.data],
  )
  const numbers = useMemo(() => top.map((r) => r.driver_number), [top])

  return (
    <Panel title={title} link={{ to: `/race/${round.meeting.meeting_key}`, text: 'Full result' }}>
      {top.length === 0 ? (
        <QueryStatus state={results} what="the result" rows={3} />
      ) : (
        <>
          {entry.data && <LapTrace session={session} numbers={numbers} drivers={drivers} />}
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Pos</th>
                <th scope="col">Driver</th>
                <th scope="col" className="num">
                  Time / Gap
                </th>
              </tr>
            </thead>
            <tbody>
              {top.map((r) => {
                const d = drivers.get(r.driver_number)
                // Quali: the last time set (Q3 for the top three); race: total time, then gaps.
                const value =
                  r.position === 1
                    ? fmtDuration(at(r.duration) as number | null)
                    : fmtGap(at(r.gap_to_leader) as number | string | null)
                return (
                  <tr key={r.driver_number} className={r.position === 1 ? 'is-lead' : undefined}>
                    <td className="pos">P{r.position}</td>
                    <td>
                      <span className="who">
                        <Stripe colour={teamColour(d?.team_colour)} />
                        <span className="who__name">
                          {d ? surname(d.last_name) : `#${r.driver_number}`} <span className="who__code">{teamCode(d?.team_name)}</span>
                        </span>
                      </span>
                    </td>
                    <td className={`num${r.position === 1 ? '' : ' dim'}`}>{value}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </>
      )}
    </Panel>
  )
}

export function HomeScreen() {
  const { season } = useSeason()
  const st = useStandings(season)
  const cal = st.calendar
  const now = st.now

  if (!cal) {
    return (
      <section className="screen">
        <QueryStatus state={st.status} what={`the ${season} season`} rows={6} />
      </section>
    )
  }

  const running = !!cal.next
  const fresh = running ? justFinished(cal.rounds, now) : undefined
  const last = cal.lastCompleted
  const lastRace = last?.sessions.find((s) => s.session.session_name === 'Race')
  const finalRound = cal.rounds.filter((r) => r.state !== 'cancelled').at(-1)
  const seasonDone = !running && last && last === finalRound
  const champ = st.drivers?.[0]
  const champTeam = st.teams?.[0]
  const result = fresh ?? (last && lastRace ? { round: last, session: lastRace } : undefined)
  const resultTitle = fresh
    ? `${shortGpName(fresh.round.meeting.meeting_name)} · ${fresh.session.session.session_name}`
    : `${seasonDone ? 'Final race' : 'Last race'} · ${result ? shortGpName(result.round.meeting.meeting_name) : ''}`

  return (
    <section className="screen home">
      <h1 className="visually-hidden">Parc Fermé: {season} season</h1>

      {cal.next ? (
        <>
          <NextRacePanel round={cal.next} now={now} />
          <Panel title="Schedule" aside="Local">
            <Schedule sessions={cal.next.sessions} now={now} />
          </Panel>
        </>
      ) : (
        cal.rounds.length > 0 && (
          <Panel title={`${season} season`} aside={<span className="accent">{seasonDone ? 'COMPLETE' : 'NO RACES AHEAD'}</span>}>
            {seasonDone && (champ?.driver || champTeam) && (
              <dl className="champs">
                {champ?.driver && (
                  <div>
                    <dt className="label">Drivers' champion</dt>
                    <dd className="who">
                      <Stripe colour={teamColour(champ.driver.team_colour)} tall />
                      <span className="who__name">{`${champ.driver.first_name} ${surname(champ.driver.last_name)}`}</span>
                      <span className="mono champs__pts">{fmtPoints(champ.points)} PTS</span>
                    </dd>
                  </div>
                )}
                {champTeam && (
                  <div>
                    <dt className="label">Constructors' champion</dt>
                    <dd className="who">
                      <Stripe colour={teamColour(champTeam.colour)} tall />
                      <span className="who__name">{champTeam.team}</span>
                      <span className="mono champs__pts">{fmtPoints(champTeam.points)} PTS</span>
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </Panel>
        )
      )}

      {result && <LatestResult key={result.session.session.session_key} title={resultTitle} round={result.round} session={result.session} />}

      {st.noneYet ? (
        <p className="panel empty">Standings appear after the first race.</p>
      ) : (
        <>
          <Panel title={seasonDone ? 'Final drivers · Top 3' : 'Drivers · Top 3'} link={{ to: '/standings', text: 'Standings' }}>
            {st.drivers ? <DriverTable list={st.drivers.slice(0, 3)} gap={false} /> : <QueryStatus state={st.status} what="the standings" rows={3} />}
          </Panel>
          <Panel title={seasonDone ? 'Final teams · Top 3' : 'Teams · Top 3'} link={{ to: '/standings?view=teams', text: 'Standings' }}>
            {st.teams ? <TeamTable list={st.teams.slice(0, 3)} gap={false} /> : <QueryStatus state={st.teamsStatus} what="the team standings" rows={3} />}
          </Panel>
        </>
      )}
    </section>
  )
}
