import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import { useQuery } from '../api/useQuery'
import { Panel, Stripe } from '../components/Panel'
import { TraceChart } from '../components/TraceChart'
import { QueryStatus, Skeleton } from '../components/Status'
import { Flag } from '../components/Flag'
import { buildProgress, meetingRange } from '../data/progress'
import { useStandings } from '../data/useStandings'
import { fmtPoints, shortGpName, teamCode, teamColour } from '../lib/format'
import { useSeason } from '../season'
import { BackButton } from './BackButton'
import { DriverTable } from './Standings'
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
      <section className="screen detail">
        <BackButton />
        {st.teamsStatus.error ? <QueryStatus state={st.teamsStatus} what="this team" /> : <Skeleton rows={6} />}
      </section>
    )
  }

  if (!standing) {
    return (
      <section className="screen detail">
        <BackButton />
        <div className="status-card">
          <p className="status-card__title">Not in the {season} championship</p>
          <p className="status-card__body">{team} has no {season} standings. Try another season.</p>
        </div>
      </section>
    )
  }

  const best = progress.reduce((m, p) => Math.max(m, p.gained), 0)
  const colour = teamColour(standing.colour)

  return (
    <section className="screen detail">
      <BackButton />

      <Panel title="Constructor" titleAs="h2" aside={teamCode(team)}>
        <div className="dhead">
          <div className="dhead__text">
            <h1 className="dhead__name">{team}</h1>
            <p className="who dhead__team">
              <Stripe colour={colour} />
              Constructors' championship {season}
            </p>
          </div>
        </div>
        <dl className="sheet sheet--2">
          <div>
            <dt className="label">Pos</dt>
            <dd className={`mono${standing.position === 1 ? ' accent' : ''}`}>P{standing.position}</dd>
          </div>
          <div>
            <dt className="label">Pts</dt>
            <dd className="mono">{fmtPoints(standing.points)}</dd>
          </div>
        </dl>
      </Panel>

      {teamDrivers.length > 0 && (
        <Panel title="Drivers">
          <DriverTable list={teamDrivers} gap={false} />
        </Panel>
      )}

      <Panel title={`Points trace · ${season}`}>
        {progressQ.data ? (
          <TraceChart
            traces={[{ key: team, code: teamCode(team), colour, points: progress }]}
            label={`${team} championship points by round, ${season}`}
          />
        ) : (
          <QueryStatus state={progressQ} what="the points history" rows={5} />
        )}
      </Panel>

      {progress.length > 0 && (
        <Panel title="Points per round">
          <table className="table dres">
            <thead>
              <tr>
                <th scope="col">Rd</th>
                <th scope="col">Grand Prix</th>
                <th scope="col" className="num">
                  Scored
                </th>
                <th scope="col" className="num">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {progress.map((p) => (
                <tr key={p.round.meeting.meeting_key}>
                  <td className="pos">{String(p.round.round).padStart(2, '0')}</td>
                  <td>
                    <Link className="dres__gp" to={`/race/${p.round.meeting.meeting_key}`}>
                      <Flag src={p.round.meeting.country_flag} country={p.round.meeting.country_name} />
                      <span>{shortGpName(p.round.meeting.meeting_name).replace(/ GP$/, '')}</span>
                    </Link>
                  </td>
                  <td className={`num${p.gained === best && best > 0 ? '' : ' dim'}`}>
                    {p.gained ? `+${fmtPoints(p.gained)}` : '—'}
                  </td>
                  <td className="num">{fmtPoints(p.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </section>
  )
}
