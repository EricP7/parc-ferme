// Home adapts to the moment:
// - just after a result session: that result leads, then the next session
// - before a session / other days: the next race ticket leads
// - off-season or a past season: the final race and final standings

import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '../components/Icons'
import { NextTicket } from '../components/NextTicket'
import { Ticket } from '../components/Ticket'
import { Podium } from '../components/Podium'
import { QueryStatus } from '../components/Status'
import type { Round, WeekendSession } from '../data/calendar'
import { useStandings } from '../data/useStandings'
import { shortGpName } from '../lib/format'
import { useSeason } from '../season'
import { DriverRow, TeamRow } from './Standings'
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
  // While a weekend is running and a fresh result leads, the previous race podium is noise.
  const showLastRace = last && lastRace && !fresh

  return (
    <section className="home">
      <h1 className="visually-hidden">Parc Fermé: {season} season</h1>

      {fresh && (
        <div className="home__block">
          <SectionHead
            title={`${shortGpName(fresh.round.meeting.meeting_name)} ${fresh.session.session.session_name}`}
            to={`/race/${fresh.round.meeting.meeting_key}`}
            link="Full result"
          />
          <Podium session={fresh.session} />
        </div>
      )}

      {cal.next ? (
        <div className="home__block home__lead">
          <NextTicket round={cal.next} now={now} />
        </div>
      ) : (
        cal.rounds.length > 0 && (
          <div className="home__season-done home__block">
            <p className="home__season-title">
              {last && last === cal.rounds.filter((r) => r.state !== 'cancelled').at(-1)
                ? `${season} season complete`
                : `No upcoming races in ${season}`}
            </p>
            {st.drivers?.[0]?.driver && last === cal.rounds.filter((r) => r.state !== 'cancelled').at(-1) && (
              <p className="home__champion">
                Champion: <b>{st.drivers[0].driver.first_name} {st.drivers[0].driver.last_name.charAt(0)}{st.drivers[0].driver.last_name.slice(1).toLowerCase()}</b>
                {st.teams?.[0] && <> · Teams: <b>{st.teams[0].team}</b></>}
              </p>
            )}
          </div>
        )
      )}

      {showLastRace && (
        <div className="home__block">
          <SectionHead
            title={`${running ? 'Last race' : 'Final race'}: ${shortGpName(last.meeting.meeting_name)}`}
            to={`/race/${last.meeting.meeting_key}`}
            link="Full result"
          />
          {!running && (
            <div className="home__final-ticket">
              <Ticket
                round={last}
                winner={st.winners.get(last.meeting.meeting_key)}
                winnerDriver={st.winners.get(last.meeting.meeting_key) ? st.lookup.get(st.winners.get(last.meeting.meeting_key)!.driver_number) : undefined}
                now={now}
              />
            </div>
          )}
          {/* Off-season the punched ticket carries the winner; the podium would repeat it. */}
          {running && <Podium session={lastRace} />}
        </div>
      )}

      {st.noneYet ? (
        <p className="empty home__block">Standings appear after the first race.</p>
      ) : (
        <>
          <div className="home__block">
            <SectionHead title={running ? 'Drivers' : 'Final drivers'} to="/standings" link="Standings" />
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
            <SectionHead title={running ? 'Teams' : 'Final teams'} to="/standings?view=teams" link="Standings" />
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
