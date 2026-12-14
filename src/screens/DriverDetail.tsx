import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import type { SessionResult } from '../api/types'
import { useQuery } from '../api/useQuery'
import { Panel, Stripe } from '../components/Panel'
import { TraceChart } from '../components/TraceChart'
import { QueryStatus, Skeleton } from '../components/Status'
import { Flag } from '../components/Flag'
import { buildProgress, meetingRange } from '../data/progress'
import { useStandings } from '../data/useStandings'
import { fmtPoints, shortGpName, surname, teamCode, teamColour } from '../lib/format'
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
      <section className="screen detail">
        <BackButton />
        {st.status.error ? <QueryStatus state={st.status} what="this driver" /> : <Skeleton rows={6} />}
      </section>
    )
  }

  if (!standing) {
    return (
      <section className="screen detail">
        <BackButton />
        <div className="status-card">
          <p className="status-card__title">Not in the {season} championship</p>
          <p className="status-card__body">Driver #{number} has no {season} standings. Try another season.</p>
        </div>
      </section>
    )
  }

  const colour = teamColour(d?.team_colour)
  const name = d ? `${d.first_name} ${surname(d.last_name)}` : `Driver #${number}`

  return (
    <section className="screen detail">
      <BackButton />

      <Panel title={`Driver · #${number}`} titleAs="h2" aside={teamCode(d?.team_name)}>
        <div className="dhead">
          {d?.headshot_url && <img className="dhead__photo" src={d.headshot_url} alt="" width={64} height={64} />}
          <div className="dhead__text">
            <h1 className="dhead__name">{name}</h1>
            <p className="who dhead__team">
              <Stripe colour={colour} />
              {d?.team_name ?? '—'}
            </p>
          </div>
          <span className="dhead__number mono" aria-label={`Car number ${number}`}>
            {number}
          </span>
        </div>
        <dl className="sheet">
          <div>
            <dt className="label">Pos</dt>
            <dd className={`mono${standing.position === 1 ? ' accent' : ''}`}>P{standing.position}</dd>
          </div>
          <div>
            <dt className="label">Pts</dt>
            <dd className="mono">{fmtPoints(standing.points)}</dd>
          </div>
          <div>
            <dt className="label">Wins</dt>
            <dd className="mono">{wins}</dd>
          </div>
          <div>
            <dt className="label">Podiums</dt>
            <dd className="mono">{podiums}</dd>
          </div>
        </dl>
      </Panel>

      <Panel title={`Points trace · ${season}`} aside={progress.length ? `R01–R${String(progress.at(-1)!.round.round).padStart(2, '0')}` : undefined}>
        {progressQ.data ? (
          <TraceChart
            traces={[{ key: String(number), code: d?.name_acronym ?? `#${number}`, colour, points: progress }]}
            label={`${name}'s championship points by round, ${season}`}
          />
        ) : (
          <QueryStatus state={progressQ} what="the points history" rows={5} />
        )}
      </Panel>

      <Panel title="Results">
        {resultsQ.data ? (
          results.length ? (
            <table className="table dres">
              <thead>
                <tr>
                  <th scope="col">Rd</th>
                  <th scope="col">Grand Prix</th>
                  <th scope="col" className="num">Q</th>
                  {hasSprints && (
                    <th scope="col" className="num">
                      Spr
                    </th>
                  )}
                  <th scope="col" className="num">
                    Race
                  </th>
                  <th scope="col" className="num">
                    Pts
                  </th>
                </tr>
              </thead>
              <tbody>
                {results.map(({ round, race, sprint, quali, points }) => {
                  const rc = cell(race)
                  const sc = cell(sprint)
                  return (
                    <tr key={round.meeting.meeting_key} className={race?.position === 1 ? 'is-win' : undefined}>
                      <td className="pos">{String(round.round).padStart(2, '0')}</td>
                      <td>
                        <Link className="dres__gp" to={`/race/${round.meeting.meeting_key}`}>
                          <Flag src={round.meeting.country_flag} country={round.meeting.country_name} />
                          <span>{shortGpName(round.meeting.meeting_name).replace(/ GP$/, '')}</span>
                        </Link>
                      </td>
                      <td className="num dim">{cell(quali).text}</td>
                      {hasSprints && <td className={`num${sc.out ? ' is-void' : ' dim'}`}>{sc.text}</td>}
                      <td className={`num${rc.out ? ' is-void' : ''}${race?.position === 1 ? ' accent' : ''}`}>{rc.text}</td>
                      <td className="num">{points ? fmtPoints(points) : ''}</td>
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
      </Panel>
    </section>
  )
}
