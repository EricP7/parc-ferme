// Home fits on one screen:
// - the yellow next-race card (countdown, race start, season ticks, weekend chips, details button),
//   or, off-season, the yellow season card with the champion;
// - the latest result: just after a session, that session's top three; otherwise the last race;
// - two tiles: the drivers' and the teams' leader with their lead over P2.

import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { queries } from '../api/openf1'
import type { Driver } from '../api/types'
import { useQuery } from '../api/useQuery'
import { Panel, Stripe } from '../components/Panel'
import { NextRaceHero } from '../components/RacePanels'
import { seasonTicks } from '../data/seasonTicks'
import { QueryStatus } from '../components/Status'
import { Ticks } from '../components/Ticks'
import { isFinal, type Round, type WeekendSession } from '../data/calendar'
import { useStandings, type DriverStanding, type TeamStanding } from '../data/useStandings'
import { useHeader } from '../lib/header'
import { fmtDuration, fmtGap, fmtPoints, shortGpName, surname, teamCode, teamColour } from '../lib/format'
import { useSeason } from '../season'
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

/** Top three of a session as rows. */
function LatestResult({ title, round, session }: { title: string; round: Round; session: WeekendSession }) {
  const key = session.session.session_key
  const results = useQuery(queries.sessionResult(key, isFinal(session.end)))
  const entry = useQuery(queries.drivers(key))
  const drivers = useMemo(() => new Map<number, Driver>((entry.data ?? []).map((d) => [d.driver_number, d])), [entry.data])
  const top = useMemo(
    () => (results.data ?? []).filter((r) => r.position != null && r.position <= 3).sort((a, b) => a.position! - b.position!),
    [results.data],
  )

  return (
    <Panel title={title} link={{ to: `/race/${round.meeting.meeting_key}`, text: 'Full' }}>
      {top.length === 0 ? (
        <QueryStatus state={results} what="the result" rows={3} />
      ) : (
        <table className="table home-result">
          <tbody>
            {top.map((r) => {
              const d = drivers.get(r.driver_number)
              // Quali: the last time set (Q3 for the top three); race: total time, then gaps.
              const value =
                r.position === 1 ? fmtDuration(at(r.duration) as number | null) : fmtGap(at(r.gap_to_leader) as number | string | null)
              return (
                <tr key={r.driver_number}>
                  <td className="pos">P{String(r.position).padStart(2, '0')}</td>
                  <td>
                    <span className="who">
                      <Stripe colour={teamColour(d?.team_colour)} />
                      <span className="who__name">{d ? surname(d.last_name) : `#${r.driver_number}`}</span>
                    </span>
                  </td>
                  <td className="num">{value}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </Panel>
  )
}

function LeaderTile({ label, to, name, colour, points, lead }: { label: string; to: string; name: string; colour: string; points: number; lead?: number }) {
  return (
    <Link to={to} className="tile leader">
      <span className="label">{label}</span>
      <span className="leader__who">
        <Stripe colour={colour} />
        <span>{name}</span>
      </span>
      <span className="leader__nums">
        <span className="tile__value">{fmtPoints(points)}</span>
        {lead != null && <span className="leader__lead" aria-label={`${fmtPoints(lead)} points ahead`}>+{fmtPoints(lead)}</span>}
      </span>
    </Link>
  )
}

function Leaders({ drivers, teams, final }: { drivers?: DriverStanding[]; teams?: TeamStanding[]; final: boolean }) {
  const d = drivers?.[0]
  const t = teams?.[0]
  if (!d && !t) return null
  return (
    <div className="pair">
      {d && (
        <LeaderTile
          label={final ? 'Champion' : 'Drivers'}
          to="/standings"
          name={d.driver ? surname(d.driver.last_name) : `#${d.number}`}
          colour={teamColour(d.driver?.team_colour)}
          points={d.points}
          lead={drivers?.[1] ? d.points - drivers[1].points : undefined}
        />
      )}
      {t && (
        <LeaderTile
          label={final ? 'Constructors' : 'Teams'}
          to="/standings?view=teams"
          name={t.team}
          colour={teamColour(t.colour)}
          points={t.points}
          lead={teams?.[1] ? t.points - teams[1].points : undefined}
        />
      )}
    </div>
  )
}

/** Off-season: the season card with the champion. */
function SeasonHero({ season, rounds, champ, done }: { season: number; rounds: Round[]; champ?: DriverStanding; done: boolean }) {
  const t = seasonTicks(rounds)
  return (
    <section className="hero">
      <div className="hero__row">
        <h1 className="label">{season} season</h1>
        <span className="pill">
          <i aria-hidden="true" />
          {done ? 'Complete' : 'No races ahead'}
        </span>
      </div>
      {done && champ && (
        <>
          <span className="label">World champion</span>
          <span className="huge huge--name">{champ.driver ? surname(champ.driver.last_name) : `#${champ.number}`}</span>
          <div className="hero__row">
            <span className="mid">{fmtPoints(champ.points)} pts</span>
            <span className="mid">{teamCode(champ.driver?.team_name)}</span>
          </div>
        </>
      )}
      <Ticks total={t.total} on={t.done} label={`${t.done} of ${t.total} rounds done`} />
      <Link to="/calendar" className="btn-black">
        Season results
      </Link>
    </section>
  )
}

export function HomeScreen() {
  const { season } = useSeason()
  useHeader({ title: 'Parc Fermé', sub: `${season} season` })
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
  const seasonDone = !running && !!last && last === finalRound
  const result = fresh ?? (last && lastRace ? { round: last, session: lastRace } : undefined)
  const resultTitle = fresh
    ? `${fresh.session.session.session_name} · ${shortGpName(fresh.round.meeting.meeting_name)}`
    : `${seasonDone ? 'Final race' : 'Last race'} · ${result ? shortGpName(result.round.meeting.meeting_name) : ''}`

  return (
    <section className="screen home">
      {cal.next ? (
        <NextRaceHero round={cal.next} rounds={cal.rounds} now={now} />
      ) : (
        cal.rounds.length > 0 && <SeasonHero season={season} rounds={cal.rounds} champ={st.drivers?.[0]} done={seasonDone} />
      )}

      {result && <LatestResult key={result.session.session.session_key} title={resultTitle} round={result.round} session={result.session} />}

      {st.noneYet ? (
        <p className="panel empty">Standings appear after the first race.</p>
      ) : st.drivers ? (
        <Leaders drivers={st.drivers} teams={st.teams} final={seasonDone} />
      ) : (
        <QueryStatus state={st.status} what="the standings" rows={2} />
      )}
    </section>
  )
}
