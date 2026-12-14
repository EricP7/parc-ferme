// Championship points as telemetry traces: one 2px line per driver or team in its team colour,
// a dashed engineering grid, round ticks along the bottom. The legend doubles as the readout:
// touch or hover a round and every channel shows its total there.

import { useId, useMemo, useRef, useState } from 'react'
import type { ProgressPoint } from '../data/progress'
import { fmtPoints, shortGpName } from '../lib/format'
import './TraceChart.css'

export interface Trace {
  key: string
  /** Short channel name: "ANT", "MCL". */
  code: string
  colour: string
  points: ProgressPoint[]
}

const W = 340
const H = 150
const PAD = { top: 10, right: 8, bottom: 8, left: 34 }

function niceMax(v: number): number {
  if (v <= 10) return 10
  const step = 10 ** Math.floor(Math.log10(v))
  return Math.ceil(v / (step / 2)) * (step / 2)
}

const pad2 = (n: number | null | undefined) => (n == null ? '—' : `R${String(n).padStart(2, '0')}`)

export function TraceChart({ traces, label }: { traces: Trace[]; label: string }) {
  const [active, setActive] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const titleId = useId()
  const rounds = useMemo(() => traces.reduce((m, t) => Math.max(m, t.points.length), 0), [traces])

  const geo = useMemo(() => {
    const max = niceMax(Math.max(1, ...traces.flatMap((t) => t.points.map((p) => p.total))))
    const iw = W - PAD.left - PAD.right
    const ih = H - PAD.top - PAD.bottom
    const x = (i: number) => PAD.left + (rounds > 1 ? (i / (rounds - 1)) * iw : iw / 2)
    const y = (v: number) => PAD.top + ih - (v / max) * ih
    return { max, x, y, iw }
  }, [traces, rounds])

  if (!rounds) return <p className="empty">No points data yet.</p>

  const last = rounds - 1
  const shown = active ?? last
  const ref = traces[0].points
  const roundAt = ref[Math.min(shown, ref.length - 1)]?.round
  const lead = Math.max(...traces.map((t) => t.points[Math.min(shown, t.points.length - 1)]?.total ?? 0))

  function onPointer(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((px - PAD.left) / geo.iw) * last)
    setActive(Math.max(0, Math.min(last, i)))
  }

  // Five round ticks, always including the first and last.
  const ticks = [...new Set([0, Math.round(last / 4), Math.round(last / 2), Math.round((3 * last) / 4), last])]

  return (
    <figure className="trace">
      <div className="trace__legend mono" aria-live="polite">
        {traces.map((t) => {
          const p = t.points[Math.min(shown, t.points.length - 1)]
          return (
            <span key={t.key} className="trace__chan">
              <i style={{ background: t.colour }} aria-hidden="true" />
              {t.code} <b>{fmtPoints(p?.total ?? 0)}</b>
            </span>
          )
        })}
        <span className="trace__at">
          {active != null && roundAt ? `${pad2(roundAt.round)} ${shortGpName(roundAt.meeting.meeting_name)}` : ''}
          {active == null && traces.length > 1
            ? `GAP ${fmtPoints((traces[1].points.at(-1)?.total ?? 0) - lead)}`
            : ''}
        </span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="trace__svg"
        role="img"
        aria-labelledby={titleId}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setActive(null)}
      >
        <title id={titleId}>{label}</title>
        {[0, geo.max / 2, geo.max].map((t) => (
          <g key={t}>
            <line className={`trace__grid${t === 0 ? ' is-base' : ''}`} x1={PAD.left} x2={W - PAD.right} y1={geo.y(t)} y2={geo.y(t)} />
            <text className="trace__axis" x={PAD.left - 6} y={geo.y(t) + 4} textAnchor="end">
              {fmtPoints(t)}
            </text>
          </g>
        ))}
        {ticks.map((i) => (
          <line key={i} className="trace__grid is-v" x1={geo.x(i)} x2={geo.x(i)} y1={PAD.top} y2={H - PAD.bottom} />
        ))}
        <g className="draw">
        {[...traces].reverse().map((t) => (
          <path
            key={t.key}
            d={t.points.map((p, i) => `${i ? 'L' : 'M'}${geo.x(i).toFixed(1)},${geo.y(p.total).toFixed(1)}`).join(' ')}
            fill="none"
            stroke={t.colour}
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ))}
        </g>
        {active !== null && <line className="trace__cross" x1={geo.x(active)} x2={geo.x(active)} y1={PAD.top} y2={H - PAD.bottom} />}
        {traces.map((t) => {
          const i = Math.min(shown, t.points.length - 1)
          const p = t.points[i]
          return p ? <circle key={t.key} cx={geo.x(i)} cy={geo.y(p.total)} r={3.5} fill={t.colour} className="trace__dot" /> : null
        })}
      </svg>
      <div className="trace__x mono" aria-hidden="true">
        {ticks.map((i) => (
          <span key={i}>{pad2(ref[Math.min(i, ref.length - 1)]?.round.round)}</span>
        ))}
      </div>
      <figcaption className="visually-hidden">
        {traces
          .map((t) => `${t.code}: ${t.points.map((p) => `round ${p.round.round} ${fmtPoints(p.total)}`).join(', ')}`)
          .join('. ')}
      </figcaption>
    </figure>
  )
}
