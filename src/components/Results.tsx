// Classification tables for Race / Sprint, Qualifying / Sprint Quali and Practice.

import { queries } from '../api/openf1'
import type { Driver, SessionResult } from '../api/types'
import { useQuery } from '../api/useQuery'
import { isFinal, type WeekendSession } from '../data/calendar'
import { fmtDuration, fmtGap, fmtPoints, surname, teamCode, teamColour } from '../lib/format'
import { Stripe } from './Panel'
import { QueryStatus } from './Status'
import './Results.css'

const isQuali = (name: string) => /qualifying|shootout/i.test(name)
const isPractice = (name: string) => /practice/i.test(name)

function statusLabel(r: SessionResult): string {
  if (r.dsq) return 'DSQ'
  if (r.dns) return 'DNS'
  if (r.dnf) return 'DNF'
  return r.position != null ? `P${r.position}` : 'NC'
}

function sortRows(rows: SessionResult[]): SessionResult[] {
  const rank = (r: SessionResult) => (r.position ?? 100) + (r.dnf ? 1 : 0) + (r.dns ? 2 : 0) + (r.dsq ? 3 : 0)
  return [...rows].sort((a, b) => rank(a) - rank(b) || (b.number_of_laps ?? 0) - (a.number_of_laps ?? 0))
}

function DriverCell({ d, number }: { d: Driver | undefined; number: number }) {
  return (
    <td>
      <span className="who">
        <Stripe colour={teamColour(d?.team_colour)} />
        <span className="who__name">
          {d ? surname(d.last_name || d.full_name) : `#${number}`}{' '}
          <span className="who__code">{teamCode(d?.team_name)}</span>
        </span>
      </span>
    </td>
  )
}

const at = <T,>(v: T | T[] | null | undefined, i: number): T | null | undefined =>
  Array.isArray(v) ? v[i] : i === 0 ? v : undefined

export function Results({ session }: { session: WeekendSession }) {
  const key = session.session.session_key
  const final = isFinal(session.end)
  const results = useQuery(queries.sessionResult(key, final))
  const drivers = useQuery(queries.drivers(key))
  const byNumber = new Map((drivers.data ?? []).map((d) => [d.driver_number, d]))
  const quali = isQuali(session.session.session_name)
  const practice = isPractice(session.session.session_name)

  if (results.loading || (results.error && !results.data)) {
    return <QueryStatus state={results} what={`the ${session.session.session_name} result`} rows={8} />
  }

  const rows = sortRows(results.data ?? [])
  if (!rows.length) {
    return (
      <p className="empty">
        {session.state === 'live' ? 'Session in progress. Results appear when it ends.' : 'No results published yet.'}
      </p>
    )
  }

  const out = (r: SessionResult) => r.dnf || r.dns || r.dsq || r.position == null

  return (
    <>
      <QueryStatus state={results} what="the result" />
      <table className={`table res${quali ? ' res--quali' : ''}`}>
        <thead>
          {practice ? (
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Driver</th>
              <th scope="col" className="num">Laps</th>
              <th scope="col" className="num">Best</th>
              <th scope="col" className="num">Gap</th>
            </tr>
          ) : quali ? (
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Driver</th>
              <th scope="col" className="num">Q1</th>
              <th scope="col" className="num">Q2</th>
              <th scope="col" className="num">Q3</th>
            </tr>
          ) : (
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Driver</th>
              <th scope="col" className="num">Time / Gap</th>
              <th scope="col" className="num">Pts</th>
            </tr>
          )}
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.driver_number} className={out(r) ? 'is-out' : r.position === 1 ? 'is-lead' : undefined}>
              <td className="pos">{statusLabel(r)}</td>
              <DriverCell d={byNumber.get(r.driver_number)} number={r.driver_number} />
              {practice ? (
                <>
                  <td className="num dim">{r.number_of_laps ?? '—'}</td>
                  <td className="num">{fmtDuration(at(r.duration, 0) as number | null)}</td>
                  <td className="num dim">{r.position === 1 ? '' : fmtGap(at(r.gap_to_leader, 0))}</td>
                </>
              ) : quali ? (
                [0, 1, 2].map((i) => {
                  const t = at(r.duration, i)
                  return (
                    <td key={i} className={`num${i === 2 ? '' : ' dim'}`}>
                      {t == null ? '—' : fmtDuration(t)}
                    </td>
                  )
                })
              ) : (
                <>
                  <td className={`num${r.position === 1 ? '' : ' dim'}`}>
                    {out(r)
                      ? ''
                      : r.position === 1
                        ? fmtDuration(at(r.duration, 0) as number | null)
                        : fmtGap(at(r.gap_to_leader, 0))}
                  </td>
                  <td className="num lead">{r.points ? fmtPoints(r.points) : ''}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
