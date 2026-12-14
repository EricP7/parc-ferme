// Home adapts to the moment:
// - the next race is always the big board, with its countdown plate in yellow
// - just after a result session, that result follows as P-plates; otherwise the last race
// - off-season or a past season: a season board with the champions, then the final race

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '../components/Icons'
import { Plate } from '../components/Plate'
import { NextRaceBoard, Slot } from '../components/RaceBoard'
import { ResultPlates } from '../components/ResultPlates'
import { QueryStatus } from '../components/Status'
import type { Round, WeekendSession } from '../data/calendar'
import { useStandings } from '../data/useStandings'
import { shortGpName, teamColour } from '../lib/format'
import { useSeason } from '../season'
import { DriverRow, TeamRow } from './Standings'
import '../components/RaceBoard.css'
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

function SectionHead({ title, to, link }: { title: ReactNode; to: string; link: string }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      <Link to={to} className="section-link">
        {link}
        <ChevronRightIcon />
      </Link>
    </div>
  )
}

const cap = (s: string) => s.charAt(0) + s.slice(1).toLowerCase()

export function HomeScreen() {
  const { season } = useSeason()
  const st = useStandings(season)
  const cal = st.calendar
  const now = st.now

  if (!cal) {
    return (
      <section className="home">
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

  return (
    <section className="home">
      <h1 className="visually-hidden">Parc Fermé: {season} season</h1>

      {cal.next ? (
        <NextRaceBoard round={cal.next} now={now} />
      ) : (
        cal.rounds.length > 0 && (
          <div className="board board--season">
            <div className="board__head">
              <h2 className="board__name">{seasonDone ? `${season} season complete` : `No upcoming races in ${season}`}</h2>
            </div>
            {seasonDone && (champ?.driver || champTeam) && (
              <div className="board__slots">
                {champ?.driver && (
                  <Slot label="Champ">
                    <Plate tone="yellow" className="slot__value" label={`Drivers' champion ${champ.driver.full_name}`}>
                      <span className="team-tab slot__tab" style={{ background: teamColour(champ.driver.team_colour) }} />
                      {cap(champ.driver.last_name)}
                    </Plate>
                  </Slot>
                )}
                {champTeam && (
                  <Slot label="Teams">
                    <Plate className="slot__value" label={`Teams' champion ${champTeam.team}`}>
                      <span className="team-tab slot__tab" style={{ background: teamColour(champTeam.colour) }} />
                      {champTeam.team}
                    </Plate>
                  </Slot>
                )}
              </div>
            )}
          </div>
        )
      )}

      {result && (
        <div className="home__block">
          <SectionHead
            title={
              fresh
                ? `${shortGpName(fresh.round.meeting.meeting_name)} ${fresh.session.session.session_name}`
                : `${running ? 'Last race' : seasonDone ? 'Final race' : 'Last race'}: ${shortGpName(result.round.meeting.meeting_name)}`
            }
            to={`/race/${result.round.meeting.meeting_key}`}
            link="Full result"
          />
          <ResultPlates session={result.session} fresh={!!fresh} />
        </div>
      )}

      {st.noneYet ? (
        <p className="empty home__block">Standings appear after the first race.</p>
      ) : (
        <>
          <div className="home__block">
            <SectionHead title={seasonDone ? 'Final drivers' : 'Drivers'} to="/standings" link="Standings" />
            {st.drivers ? (
              <ol className="st">
                {st.drivers.slice(0, 3).map((s) => (
                  <DriverRow key={s.number} s={s} />
                ))}
              </ol>
            ) : (
              <QueryStatus state={st.status} what="the standings" rows={3} />
            )}
          </div>

          <div className="home__block">
            <SectionHead title={seasonDone ? 'Final teams' : 'Teams'} to="/standings?view=teams" link="Standings" />
            {st.teams ? (
              <ol className="st">
                {st.teams.slice(0, 3).map((s) => (
                  <TeamRow key={s.team} s={s} />
                ))}
              </ol>
            ) : (
              <QueryStatus state={st.teamsStatus} what="the team standings" rows={3} />
            )}
          </div>
        </>
      )}
    </section>
  )
}
