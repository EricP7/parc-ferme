import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import type { SessionResult } from '../api/types'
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
import './Detail.css'

function cell(r: SessionResult | undefined): { text: string; out: boolean } {
  if (!r) return { text: '', out: false }
  if (r.dsq) return { text: 'DSQ', out: true }
  if (r.dns) return { text: 'DNS', out: true }
  if (r.dnf) return { text: 'DNF', out: true }
  return { text: r.position != null ? `P${r.position}` : 'NC', out: r.position == null }
}

export function DriverDetailScreen() {
  const number = Number(useParams().number)
  const { season } = useSeason()
  const st = useStandings(season)
  const standing = st.drivers?.find((d) => d.number === number)
  const d = standing?.driver
  const rounds = useMemo(() => st.calendar?.rounds.filter((r) => r.round) ?? [], [st.calendar])
  const range = meetingRange(rounds)

  const progressQ = useQuery(range ? queries.driverProgress(number, range[0], range[1], season) : null)
  const resultsQ = useQuery(range ? queries.driverResults(number, range[0], range[1], season) : null)
  const progress = useMemo(() => buildProgress(progressQ.data ?? [], rounds), [progressQ.data, rounds])

  const results = useMemo(() => {
    const bySession = new Map((resultsQ.data ?? []).map((r) => [r.session_key, r]))
    return rounds
      .filter((r) => r.state === 'completed' || r.state === 'live')
      .map((round) => {
        const pick = (name: RegExp) => {
          const s = round.sessions.find((w) => name.test(w.session.session_name))
          return s ? bySession.get(s.session.session_key) : undefined
        }
        const race = pick(/^Race$/)
        const sprint = pick(/^Sprint$/)
        const quali = pick(/^Qualifying$/)
        const points = (race?.points ?? 0) + (sprint?.points ?? 0)
        return { round, race, sprint, quali, points, took: !!(race || sprint || quali) }
      })
      .filter((r) => r.took)
  }, [resultsQ.data, rounds])

  const wins = results.filter((r) => r.race?.position === 1).length
  const podiums = results.filter((r) => r.race?.position != null && r.race.position <= 3).length
  const hasSprints = results.some((r) => r.sprint)

  if (!st.drivers) {
    return (
      <section className="detail">
        <BackButton />
        {st.status.error ? <QueryStatus state={st.status} what="this driver" /> : <Skeleton rows={6} />}
      </section>
    )
  }

  if (!standing) {
    return (
      <section className="detail">
        <BackButton />
        <div className="status-card">
          <p className="status-card__title">Not in the {season} championship</p>
          <p className="status-card__body">Driver #{number} has no {season} standings. Try another season.</p>
        </div>
      </section>
    )
  }

  const colour = d?.team_colour
  const name = d ? `${d.first_name} ${d.last_name.charAt(0)}${d.last_name.slice(1).toLowerCase()}` : `Driver #${number}`

  return (
    <section className="detail">
      <BackButton />

      <header className="board detail-head" style={{ '--team': teamColour(colour) } as React.CSSProperties}>
        <div className="detail-head__top">
          {d?.headshot_url && (
            <img className="detail-head__photo" src={d.headshot_url} alt="" width={72} height={72} />
          )}
          <div className="detail-head__text">
            <h1 className="detail-head__name">{name}</h1>
            <p className="detail-head__team">
              <span className="team-tab" style={{ background: teamColour(colour) }} aria-hidden="true" />
              {d?.team_name ?? '—'}
            </p>
          </div>
          <Plate className="detail-head__number" label={`Car number ${number}`}>{number}</Plate>
        </div>
        <div className="detail-head__facts">
          <Plate tone={standing.position === 1 ? 'yellow' : undefined} className="detail-head__fact">{`P${standing.position}`}</Plate>
          <Plate tone="label" className="detail-head__fact">
            {fmtPoints(standing.points)}
            <span className="plate__unit">pts</span>
          </Plate>
          {wins > 0 && (
            <Plate tone="label" className="detail-head__fact">
              {wins}
              <span className="plate__unit">{wins === 1 ? 'win' : 'wins'}</span>
            </Plate>
          )}
          {podiums > 0 && (
            <Plate tone="label" className="detail-head__fact">
              {podiums}
              <span className="plate__unit">{podiums === 1 ? 'podium' : 'podiums'}</span>
            </Plate>
          )}
        </div>
      </header>

      <h2 className="section-title">Points in {season}</h2>
      {progressQ.data ? (
        <PointsChart points={progress} colour="var(--yellow)" label={`${name}'s championship points by round, ${season}`} />
      ) : (
        <QueryStatus state={progressQ} what="the points history" rows={5} />
      )}

      <h2 className="section-title">Results</h2>
      {resultsQ.data ? (
        results.length ? (
          <table className="res dres">
            <thead>
              <tr>
                <th scope="col">Rd</th>
                <th scope="col">Grand Prix</th>
                <th scope="col">Quali</th>
                {hasSprints && <th scope="col">Sprint</th>}
                <th scope="col">Race</th>
                <th scope="col">Pts</th>
              </tr>
            </thead>
            <tbody>
              {results.map(({ round, race, sprint, quali, points }) => {
                const rc = cell(race)
                const sc = cell(sprint)
                return (
                  <tr key={round.meeting.meeting_key}>
                    <td className="res__pos">{round.round}</td>
                    <td>
                      <Link className="dres__gp" to={`/race/${round.meeting.meeting_key}`}>
                        <Flag src={round.meeting.country_flag} country={round.meeting.country_name} />
                        <span>{shortGpName(round.meeting.meeting_name).replace(/ GP$/, '')}</span>
                      </Link>
                    </td>
                    <td className="res__num">{cell(quali).text}</td>
                    {hasSprints && <td className={`res__num${sc.out ? ' is-void' : ''}`}>{sc.text}</td>}
                    <td className={`res__num dres__race${rc.out ? ' is-void' : ''}${race?.position === 1 ? ' is-win' : ''}`}>
                      {rc.text}
                    </td>
                    <td className="res__num res__pts">{points ? fmtPoints(points) : ''}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : (
          <p className="empty">No results this season.</p>
        )
      ) : (
        <QueryStatus state={resultsQ} what="this driver's results" rows={8} />
      )}
    </section>
  )
}
