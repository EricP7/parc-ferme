import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import { useQuery } from '../api/useQuery'
import { PointsChart } from '../components/PointsChart'
import { Plate } from '../components/Plate'
import { QueryStatus, Skeleton } from '../components/Status'
import { Flag } from '../components/Flag'
import { buildProgress, meetingRange } from '../data/progress'
import { useStandings } from '../data/useStandings'
import { fmtPoints, shortGpName, teamColour } from '../lib/format'
import { useSeason } from '../season'
import { BackButton } from './BackButton'
import { DriverRow } from './Standings'
import './Standings.css'
import './Detail.css'

export function TeamDetailScreen() {
  const team = decodeURIComponent(useParams().name ?? '')
  const { season } = useSeason()
  const st = useStandings(season)
  const standing = st.teams?.find((t) => t.team === team)
  const rounds = useMemo(() => st.calendar?.rounds.filter((r) => r.round) ?? [], [st.calendar])
  const range = meetingRange(rounds)

  const progressQ = useQuery(range ? queries.teamProgress(team, range[0], range[1], season) : null)
  const progress = useMemo(() => buildProgress(progressQ.data ?? [], rounds), [progressQ.data, rounds])
  const teamDrivers = st.drivers?.filter((d) => d.driver?.team_name === team) ?? []

  if (!st.teams) {
    return (
      <section className="detail">
        <BackButton />
        {st.teamsStatus.error ? <QueryStatus state={st.teamsStatus} what="this team" /> : <Skeleton rows={6} />}
      </section>
    )
  }

  if (!standing) {
    return (
      <section className="detail">
        <BackButton />
        <div className="status-card">
          <p className="status-card__title">Not in the {season} championship</p>
          <p className="status-card__body">{team} has no {season} standings. Try another season.</p>
        </div>
      </section>
    )
  }

  const best = progress.reduce((m, p) => Math.max(m, p.gained), 0)

  return (
    <section className="detail">
      <BackButton />

      <header className="board detail-head" style={{ '--team': teamColour(standing.colour) } as React.CSSProperties}>
        <div className="detail-head__top">
          <div className="detail-head__text">
            <h1 className="detail-head__name">{team}</h1>
            <p className="detail-head__team">
              <span className="team-tab" style={{ background: teamColour(standing.colour) }} aria-hidden="true" />
              Teams' championship {season}
            </p>
          </div>
        </div>
        <div className="detail-head__facts">
          <Plate tone={standing.position === 1 ? 'yellow' : undefined} className="detail-head__fact">{`P${standing.position}`}</Plate>
          <Plate tone="label" className="detail-head__fact">
            {fmtPoints(standing.points)}
            <span className="plate__unit">pts</span>
          </Plate>
        </div>
      </header>

      {teamDrivers.length > 0 && (
        <>
          <h2 className="section-title">Drivers</h2>
          <ol className="st">
            {teamDrivers.map((s) => (
              <DriverRow key={s.number} s={s} />
            ))}
          </ol>
        </>
      )}

      <h2 className="section-title">Points in {season}</h2>
      {progressQ.data ? (
        <PointsChart points={progress} colour="var(--yellow)" label={`${team} championship points by round, ${season}`} />
      ) : (
        <QueryStatus state={progressQ} what="the points history" rows={5} />
      )}

      {progress.length > 0 && (
        <>
          <h2 className="section-title">Points per round</h2>
          <table className="res dres">
            <thead>
              <tr>
                <th scope="col">Rd</th>
                <th scope="col">Grand Prix</th>
                <th scope="col">Scored</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {progress.map((p) => (
                <tr key={p.round.meeting.meeting_key}>
                  <td className="res__pos">{p.round.round}</td>
                  <td>
                    <Link className="dres__gp" to={`/race/${p.round.meeting.meeting_key}`}>
                      <Flag src={p.round.meeting.country_flag} country={p.round.meeting.country_name} />
                      <span>{shortGpName(p.round.meeting.meeting_name).replace(/ GP$/, '')}</span>
                    </Link>
                  </td>
                  <td className={`res__num${p.gained === best && best > 0 ? ' is-win' : ''}`}>
                    {p.gained ? `+${fmtPoints(p.gained)}` : '—'}
                  </td>
                  <td className="res__num res__pts">{fmtPoints(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
