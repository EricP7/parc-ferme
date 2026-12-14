// Classification tables for Race / Sprint, Qualifying / Sprint Quali and Practice.

import { queries } from '../api/openf1'
import type { Driver, SessionResult } from '../api/types'
import { useQuery } from '../api/useQuery'
import { isFinal, type WeekendSession } from '../data/calendar'
import { fmtDuration, fmtGap, fmtPoints, teamColour } from '../lib/format'
import { QueryStatus } from './Status'
import './Results.css'

const isQuali = (name: string) => /qualifying|shootout/i.test(name)
const isPractice = (name: string) => /practice/i.test(name)

function statusLabel(r: SessionResult): string {
  if (r.dsq) return 'DSQ'
  if (r.dns) return 'DNS'
  if (r.dnf) return 'DNF'
  return r.position != null ? String(r.position) : 'NC'
}

function sortRows(rows: SessionResult[]): SessionResult[] {
  const rank = (r: SessionResult) => (r.position ?? 100) + (r.dnf ? 1 : 0) + (r.dns ? 2 : 0) + (r.dsq ? 3 : 0)
  return [...rows].sort((a, b) => rank(a) - rank(b) || (b.number_of_laps ?? 0) - (a.number_of_laps ?? 0))
}

function lastName(d: Driver | undefined, number: number): string {
  if (!d) return `#${number}`
  const n = d.last_name || d.full_name
  return n.charAt(0) + n.slice(1).toLowerCase()
}

function DriverCell({ d, number }: { d: Driver | undefined; number: number }) {
  return (
    <td>
      <div className="res__driver">
        <span className="swatch" style={{ background: teamColour(d?.team_colour) }} aria-hidden="true" />
        <span className="res__name">
          <b>{lastName(d, number)}</b>
          {d?.team_name && <small>{d.team_name}</small>}
        </span>
      </div>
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
      <p className="res__empty">
        {session.state === 'live' ? 'Session in progress. Results appear when it ends.' : 'No results published yet.'}
      </p>
    )
  }

  const out = (r: SessionResult) => r.dnf || r.dns || r.dsq || r.position == null

  return (
    <>
      <QueryStatus state={results} what="the result" />
      <table className={`res${quali ? ' res--quali' : ''}`}>
        <thead>
          {practice ? (
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Driver</th>
              <th scope="col">Laps</th>
              <th scope="col">Best</th>
              <th scope="col">Gap</th>
            </tr>
          ) : quali ? (
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Driver</th>
              <th scope="col">Q1</th>
              <th scope="col">Q2</th>
              <th scope="col">Q3</th>
            </tr>
          ) : (
            <tr>
              <th scope="col">Pos</th>
              <th scope="col">Driver</th>
              <th scope="col">Laps</th>
              <th scope="col">Time</th>
              <th scope="col">Pts</th>
            </tr>
          )}
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.driver_number} className={out(r) ? 'is-out' : undefined}>
              <td className="res__pos">{statusLabel(r)}</td>
              <DriverCell d={byNumber.get(r.driver_number)} number={r.driver_number} />
              {practice ? (
                <>
                  <td className="res__num">{r.number_of_laps ?? '—'}</td>
                  <td className="res__num">{fmtDuration(at(r.duration, 0) as number | null)}</td>
                  <td className="res__num">{r.position === 1 ? '' : fmtGap(at(r.gap_to_leader, 0))}</td>
                </>
              ) : quali ? (
                [0, 1, 2].map((i) => {
                  const t = at(r.duration, i)
                  return (
                    <td key={i} className="res__num">
                      {t == null ? '—' : fmtDuration(t)}
                    </td>
                  )
                })
              ) : (
                <>
                  <td className="res__num">{r.number_of_laps ?? '—'}</td>
                  <td className="res__num">
                    {out(r)
                      ? ''
                      : r.position === 1
                        ? fmtDuration(at(r.duration, 0) as number | null)
                        : fmtGap(at(r.gap_to_leader, 0))}
                  </td>
                  <td className="res__num res__pts">{r.points ? fmtPoints(r.points) : ''}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
