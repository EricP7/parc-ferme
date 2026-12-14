// Lap-time traces for the top three of a session, from OpenF1 `laps`: one line per driver
// in team colour (a dashed line when two share a team). Out-laps and laps slower than 107%
// of the session's best are left out, so the traces show real pace, not traffic.

import { useId, useMemo, useRef, useState } from 'react'
import { queries } from '../api/openf1'
import type { Driver, Lap } from '../api/types'
import { useQuery } from '../api/useQuery'
import { isFinal, type WeekendSession } from '../data/calendar'
import { fmtDuration, teamColour } from '../lib/format'
import './LapTrace.css'

const W = 340
const H = 96
const PAD = { top: 8, right: 6, bottom: 6, left: 46 }

interface Channel {
  number: number
  code: string
  colour: string
  dashed: boolean
  laps: { n: number; t: number }[]
  best: number | null
}

export function LapTrace({
  session,
  numbers,
  drivers,
}: {
  session: WeekendSession
  /** Driver numbers, P1 first (up to three). */
  numbers: number[]
  drivers: Map<number, Driver>
}) {
  const key = session.session.session_key
  const final = isFinal(session.end)
  const q1 = useQuery(numbers[0] != null ? queries.laps(key, numbers[0], final) : null)
  const q2 = useQuery(numbers[1] != null ? queries.laps(key, numbers[1], final) : null)
  const q3 = useQuery(numbers[2] != null ? queries.laps(key, numbers[2], final) : null)
  const [active, setActive] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const titleId = useId()

  const channels = useMemo<Channel[] | null>(() => {
    const sets = [q1.data, q2.data, q3.data].slice(0, numbers.length)
    if (sets.some((s) => !s)) return null
    const all = (sets as Lap[][]).flat().filter((l) => l.lap_duration && !l.is_pit_out_lap)
    const best = Math.min(...all.map((l) => l.lap_duration!))
    if (!Number.isFinite(best)) return []
    const seen = new Set<string>()
    return numbers.map((num, i) => {
      const d = drivers.get(num)
      const colour = teamColour(d?.team_colour)
      const dashed = seen.has(colour)
      seen.add(colour)
      const laps = (sets[i] as Lap[])
        .filter((l) => l.lap_duration && !l.is_pit_out_lap && l.lap_duration <= best * 1.07)
        .sort((a, b) => a.lap_number - b.lap_number)
        .map((l) => ({ n: l.lap_number, t: l.lap_duration! }))
      return {
        number: num,
        code: d?.name_acronym ?? `#${num}`,
        colour,
        dashed,
        laps,
        best: laps.length ? Math.min(...laps.map((l) => l.t)) : null,
      }
    })
  }, [q1.data, q2.data, q3.data, numbers, drivers])

  if (!channels) return <div className="laptrace laptrace--wait" aria-busy="true" />
  const pts = channels.flatMap((c) => c.laps)
  if (pts.length < 2) return null

  const maxLap = Math.max(...pts.map((p) => p.n))
  const minLap = Math.min(...pts.map((p) => p.n))
  const lo = Math.min(...pts.map((p) => p.t))
  const hi = Math.max(...pts.map((p) => p.t))
  const span = Math.max(0.5, hi - lo)
  const iw = W - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom
  const x = (n: number) => PAD.left + (maxLap > minLap ? ((n - minLap) / (maxLap - minLap)) * iw : iw / 2)
  // Faster laps sit higher, like a pace trace.
  const y = (t: number) => PAD.top + ((t - lo) / span) * ih

  function onPointer(e: React.PointerEvent<SVGSVGElement>) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = ((e.clientX - rect.left) / rect.width) * W
    const n = Math.round(minLap + ((px - PAD.left) / iw) * (maxLap - minLap))
    setActive(Math.max(minLap, Math.min(maxLap, n)))
  }

  return (
    <figure className="laptrace">
      <div className="laptrace__legend mono" aria-live="polite" title={active == null ? 'Best laps' : undefined}>
        {channels.map((c) => {
          const lap = active != null ? c.laps.find((l) => l.n === active) : undefined
          const value = active != null ? (lap ? fmtDuration(lap.t) : '—') : c.best != null ? fmtDuration(c.best) : '—'
          return (
            <span key={c.number} className="laptrace__chan">
              <i className={c.dashed ? 'is-dashed' : undefined} style={{ color: c.colour }} aria-hidden="true" />
              {c.code} <b>{value}</b>
            </span>
          )
        })}
        {active != null && <span className="laptrace__at">L{active}</span>}
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="laptrace__svg"
        role="img"
        aria-labelledby={titleId}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setActive(null)}
      >
        <title id={titleId}>Lap times of the top three, lap by lap</title>
        {[lo, lo + span / 2, lo + span].map((t, i) => (
          <g key={i}>
            <line className={`laptrace__grid${i === 1 ? ' is-mid' : ''}`} x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            {i !== 1 && (
              <text className="laptrace__axis" x={PAD.left - 6} y={y(t) + 4} textAnchor="end">
                {fmtDuration(t).replace(/(\.\d)\d\d$/, '$1')}
              </text>
            )}
          </g>
        ))}
        <g className="draw">
        {[...channels].reverse().map((c) => (
          <g key={c.number}>
            <polyline
              points={c.laps.map((l) => `${x(l.n).toFixed(1)},${y(l.t).toFixed(1)}`).join(' ')}
              fill="none"
              stroke={c.colour}
              strokeWidth={1.75}
              strokeDasharray={c.dashed ? '4 3' : undefined}
              strokeLinejoin="round"
            />
            {c.laps.length < 16 &&
              c.laps.map((l) => <circle key={l.n} cx={x(l.n)} cy={y(l.t)} r={2.2} fill={c.colour} />)}
          </g>
        ))}
        </g>
        {active != null && <line className="laptrace__cross" x1={x(active)} x2={x(active)} y1={PAD.top} y2={H - PAD.bottom} />}
      </svg>
    </figure>
  )
}
