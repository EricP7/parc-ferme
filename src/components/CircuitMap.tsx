// The circuit drawn from its real outline: a wide grey track, the selected sector (or the whole
// lap) in orange, numbered corners and the start/finish mark. Above it, S1–S3 buttons with real
// sector times and tick bars; below it, the lap record (yellow) and the race distance.

import { useState, type CSSProperties } from 'react'
import { useTask } from '../api/useQuery'
import { loadCircuitMap, loadLapRecord, type CircuitMap as Map_ } from '../data/circuitMap'
import { fmtDuration } from '../lib/format'
import { TRACK } from '../data/circuits'
import { Ticks } from './Ticks'
import './CircuitMap.css'

const DAY = 24 * 60 * 60 * 1000

function useCircuitMap(circuitKey: number, year: number) {
  return useTask(`circuit:v3:${circuitKey}:${year}`, 7 * DAY, () => loadCircuitMap(circuitKey, year))
}

/** Points from a to b going forward around the loop (inclusive). */
function slice(points: [number, number][], a: number, b: number): [number, number][] {
  return a <= b ? points.slice(a, b + 1) : [...points.slice(a), ...points.slice(0, b + 1)]
}

const toPath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')

function geometry(map: Map_) {
  const xs = map.points.map((p) => p[0])
  const ys = map.points.map((p) => p[1])
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  const size = Math.max(maxX - minX, maxY - minY)
  const pad = size * 0.08
  return {
    viewBox: `${minX - pad} ${minY - pad} ${maxX - minX + pad * 2} ${maxY - minY + pad * 2}`,
    size,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  }
}

function sectorPaths(map: Map_) {
  const s = map.sectors
  return s ? [slice(map.points, s[0], s[1]), slice(map.points, s[1], s[2]), slice(map.points, s[2], s[0])] : null
}

/**
 * Corner labels, pushed off the track at right angles on the outside of each bend.
 * Corners whose labels would collide are merged ("10–11"); labels near the
 * start/finish mark are pushed further out so they stay clear of it.
 */
function placeLabels(map: Map_, g: ReturnType<typeof geometry>) {
  const n = map.points.length
  const nearest = (x: number, y: number) => {
    let bi = 0
    let bd = Infinity
    map.points.forEach(([px, py], i) => {
      const d = (px - x) ** 2 + (py - y) ** 2
      if (d < bd) {
        bd = d
        bi = i
      }
    })
    return bi
  }
  const outward = (bi: number, x: number, y: number) => {
    const [ax, ay] = map.points[(bi - 4 + n) % n]
    const [bx, by] = map.points[(bi + 4) % n]
    let nx = -(by - ay)
    let ny = bx - ax
    const nl = Math.hypot(nx, ny) || 1
    nx /= nl
    ny /= nl
    if (nx * (x - g.cx) + ny * (y - g.cy) < 0) {
      nx = -nx
      ny = -ny
    }
    return [nx, ny]
  }
  const off = g.size * 0.05
  const minGap = g.size * 0.055
  const start = map.sectors ? map.points[map.sectors[0]] : null

  // Group corners whose label spots would overlap (in corner order).
  const spots = map.corners.map((c) => {
    const bi = nearest(c.x, c.y)
    const [nx, ny] = outward(bi, c.x, c.y)
    return { c, x: c.x + nx * off, y: c.y + ny * off, nx, ny }
  })
  const groups: (typeof spots)[] = []
  for (const sp of spots) {
    const g0 = groups.at(-1)
    const prev = g0?.at(-1)
    if (g0 && prev && Math.hypot(prev.x - sp.x, prev.y - sp.y) < minGap) g0.push(sp)
    else groups.push([sp])
  }

  return groups.map((grp) => {
    const x = grp.reduce((t, p) => t + p.x, 0) / grp.length
    const y = grp.reduce((t, p) => t + p.y, 0) / grp.length
    const text = grp.length > 1 ? `${grp[0].c.label}–${grp.at(-1)!.c.label}` : grp[0].c.label
    // Clear of the start/finish mark.
    if (start && Math.hypot(x - start[0], y - start[1]) < g.size * 0.06) {
      return { text, x: x + grp[0].nx * off, y: y + grp[0].ny * off }
    }
    return { text, x, y }
  })
}

export interface SectorTimes {
  times: [number, number, number]
  /** "Norris's best lap · Qualifying" */
  note: string
}

export function CircuitBlock({
  circuitKey,
  year,
  name,
  sectors: times,
}: {
  circuitKey: number
  year: number
  name: string
  sectors?: SectorTimes | null
}) {
  const q = useCircuitMap(circuitKey, year)
  const record = useTask(`record:v1:${circuitKey}`, DAY, () => loadLapRecord(circuitKey))
  const [sel, setSel] = useState<number | null>(null)
  const [intro, setIntro] = useState(true)
  const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const map = q.data
  const g = map ? geometry(map) : null
  const segs = map ? sectorPaths(map) : null
  const facts = TRACK[circuitKey]
  const slowest = times ? Math.max(...times.times) : 0

  return (
    <section className="cblock" aria-label={`${name} circuit`}>
      {segs && (
        <div className="cblock__sectors" role="group" aria-label="Highlight a sector">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              className="sector"
              aria-pressed={sel === i}
              onClick={() => {
                setIntro(false)
                setSel(sel === i ? null : i)
              }}
            >
              <span className="label">S{i + 1}</span>
              <span className="sector__time">{times ? times.times[i].toFixed(3) : '—'}</span>
              <Ticks total={8} on={times ? Math.round((times.times[i] / slowest) * 8) : 0} thin />
            </button>
          ))}
        </div>
      )}
      {times && <p className="cblock__note">Sector times: {times.note}</p>}

      <div className="cblock__map">
        <span className="cblock__name">{name}</span>
        {map && g ? (
          <svg viewBox={g.viewBox} role="img" aria-label={`Map of ${name}${segs ? ' in three sectors' : ''}`}>
            <path className="cmap__bed" d={`${toPath(map.points)}Z`} strokeWidth={g.size * 0.034} />
            {segs ? (
              segs.map((pts, i) => (
                <path
                  key={sel === i ? `${i}-sel` : i}
                  className={`cmap__line${sel == null || sel === i ? ' is-on' : ''}${intro ? ' is-intro' : ''}${sel === i ? ' is-sel' : ''}`}
                  style={{ '--seg': i } as CSSProperties}
                  pathLength={1}
                  d={toPath(pts)}
                  strokeWidth={g.size * (sel === i ? 0.017 : 0.011)}
                />
              ))
            ) : (
              <path className="cmap__line is-on" d={`${toPath(map.points)}Z`} strokeWidth={g.size * 0.012} />
            )}
            {segs && sel != null && !still && (
              <circle key={`car-${sel}`} className="cmap__car" r={g.size * 0.014}>
                <animateMotion dur={`${1.1 + segs[sel].length / map.points.length * 3}s`} repeatCount="indefinite" path={toPath(segs[sel])} />
              </circle>
            )}
            {placeLabels(map, g).map((l) => (
              <text
                key={l.text}
                className="cmap__corner"
                x={l.x}
                y={l.y}
                fontSize={g.size * 0.042}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {l.text}
              </text>
            ))}
            {map.sectors && (
              <rect
                className="cmap__start"
                x={map.points[map.sectors[0]][0] - g.size * 0.009}
                y={map.points[map.sectors[0]][1] - g.size * 0.024}
                width={g.size * 0.018}
                height={g.size * 0.048}
                rx={g.size * 0.004}
              />
            )}
          </svg>
        ) : (
          <div className="cblock__wait" aria-busy={q.loading}>
            {q.loading ? 'Drawing the circuit…' : 'Circuit map not available.'}
          </div>
        )}
      </div>

      <div className="pair cblock__facts">
        <div className="hero cblock__record">
          <span className="label">Lap record</span>
          <span className="cblock__time">{record.data ? fmtDuration(record.data.time) : record.loading ? '…' : '—'}</span>
          <span className="label">{record.data ? `${record.data.driver} · ${record.data.year}` : ''}</span>
        </div>
        <div className="tile cblock__laps">
          <span className="cblock__time">{facts ? facts.laps : '—'}</span>
          <span className="label">{facts ? `Laps · ${facts.km.toFixed(3)} km` : 'Laps'}</span>
        </div>
      </div>
    </section>
  )
}
