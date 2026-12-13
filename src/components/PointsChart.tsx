// Cumulative championship points over the season: one series, so no legend box;
// the section title names it. Thin 2px line, recessive grid, end value labelled
// directly, and a crosshair + readout on hover / touch.

import { useId, useMemo, useRef, useState } from 'react'
import type { ProgressPoint } from '../data/progress'
import { fmtPoints, shortGpName } from '../lib/format'
import './PointsChart.css'

const W = 340
const H = 180
const PAD = { top: 16, right: 40, bottom: 22, left: 32 }

function niceMax(v: number): number {
  if (v <= 10) return 10
  const step = 10 ** Math.floor(Math.log10(v))
  return Math.ceil(v / (step / 2)) * (step / 2)
}

export function PointsChart({ points, colour, label }: { points: ProgressPoint[]; colour: string; label: string }) {
  const [active, setActive] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const titleId = useId()

  const geo = useMemo(() => {
    const max = niceMax(Math.max(...points.map((p) => p.total), 1))
    const iw = W - PAD.left - PAD.right
    const ih = H - PAD.top - PAD.bottom
    const x = (i: number) => PAD.left + (points.length > 1 ? (i / (points.length - 1)) * iw : iw / 2)
    const y = (v: number) => PAD.top + ih - (v / max) * ih
    const ticks = [0, max / 2, max]
    return { max, x, y, ticks, iw }
  }, [points])

  if (points.length === 0) return <p className="empty">No points data yet.</p>

  const path = points.map((p, i) => `${i ? 'L' : 'M'}${geo.x(i).toFixed(1)},${geo.y(p.total).toFixed(1)}`).join(' ')
  const last = points.length - 1
  const shown = active ?? last
  const sp = points[shown]

  // Label every round when few, else every 4th plus the last.
  const every = points.length <= 8 ? 1 : 4

  function onPointer(e: React.PointerEvent<SVGSVGElement>) {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    const i = Math.round(((px - PAD.left) / geo.iw) * (points.length - 1))
    setActive(Math.max(0, Math.min(last, i)))
  }

  return (
    <figure className="pchart">
      <div className="pchart__readout" aria-live="polite">
        <span className="pchart__value">{fmtPoints(sp.total)} pts</span>
        <span className="pchart__meta">
          after R{sp.round.round} {shortGpName(sp.round.meeting.meeting_name)}
          {sp.gained > 0 ? ` · +${fmtPoints(sp.gained)}` : ''}
          {sp.position ? ` · P${sp.position}` : ''}
        </span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="pchart__svg"
        role="img"
        aria-labelledby={titleId}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={() => setActive(null)}
      >
        <title id={titleId}>{label}</title>
        {geo.ticks.map((t) => (
          <g key={t}>
            <line className="pchart__grid" x1={PAD.left} x2={W - PAD.right} y1={geo.y(t)} y2={geo.y(t)} />
            <text className="pchart__axis" x={PAD.left - 6} y={geo.y(t) + 4} textAnchor="end">
              {fmtPoints(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % every === 0 || i === last ? (
            <text key={p.round.meeting.meeting_key} className="pchart__axis" x={geo.x(i)} y={H - 6} textAnchor="middle">
              {p.round.round}
            </text>
          ) : null,
        )}
        <path d={path} fill="none" stroke={colour} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {active !== null && (
          <line className="pchart__cross" x1={geo.x(active)} x2={geo.x(active)} y1={PAD.top} y2={H - PAD.bottom} />
        )}
        <circle
          cx={geo.x(shown)}
          cy={geo.y(sp.total)}
          r={4.5}
          fill={colour}
          className="pchart__dot"
        />
        {active === null && (
          <text className="pchart__end" x={geo.x(last) + 8} y={geo.y(points[last].total) + 4}>
            {fmtPoints(points[last].total)}
          </text>
        )}
      </svg>
      <figcaption className="visually-hidden">
        {points.map((p) => `Round ${p.round.round}: ${fmtPoints(p.total)} points`).join('; ')}
      </figcaption>
    </figure>
  )
}
