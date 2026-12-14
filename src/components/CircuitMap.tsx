// The circuit drawn from its real outline: three sector channels, numbered corners,
// and the start/finish line, on an engineering grid. A small version sits in the next-race panel.

import { useMemo, useState } from 'react'
import { useTask } from '../api/useQuery'
import { loadCircuitMap, loadLapRecord, type CircuitMap as Map_ } from '../data/circuitMap'
import { fmtDuration } from '../lib/format'
import { TRACK } from '../data/circuits'
import { Panel } from './Panel'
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

/** Dashed engineering grid behind a map. */
function Grid({ g }: { g: ReturnType<typeof geometry> }) {
  const [x0, y0, w, h] = g.viewBox.split(' ').map(Number)
  const lines = [1, 2, 3]
  return (
    <g className="cmap__grid" aria-hidden="true">
      {lines.map((i) => (
        <line key={`h${i}`} x1={x0} x2={x0 + w} y1={y0 + (h * i) / 4} y2={y0 + (h * i) / 4} />
      ))}
      {lines.map((i) => (
        <line key={`v${i}`} y1={y0} y2={y0 + h} x1={x0 + (w * i) / 4} x2={x0 + (w * i) / 4} />
      ))}
    </g>
  )
}

function sectorPaths(map: Map_) {
  const s = map.sectors
  return s ? [slice(map.points, s[0], s[1]), slice(map.points, s[1], s[2]), slice(map.points, s[2], s[0])] : null
}

export function CircuitMini({ circuitKey, year }: { circuitKey: number; year: number }) {
  const q = useCircuitMap(circuitKey, year)
  const map = q.data
  if (!map) return <div className="cmini cmini--empty" aria-hidden="true" />
  const g = geometry(map)
  const segs = sectorPaths(map)
  const start = map.points[map.sectors?.[0] ?? 0]
  return (
    <div className="cmini" aria-hidden="true">
      <svg viewBox={g.viewBox}>
        <Grid g={g} />
        {segs ? (
          segs.map((pts, i) => <path key={i} className={`cmap__sector cmap__sector--${i + 1}`} d={toPath(pts)} />)
        ) : (
          <path className="cmap__sector cmap__sector--plain" d={`${toPath(map.points)}Z`} />
        )}
        <circle className="cmap__start" cx={start[0]} cy={start[1]} r={g.size * 0.03} />
      </svg>
      {segs && (
        <div className="cmini__legend mono">
          <span className="is-s1">S1</span>
          <span className="is-s2">S2</span>
          <span className="is-s3">S3</span>
        </div>
      )}
    </div>
  )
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

const SECTOR_NAMES = ['Sector 1', 'Sector 2', 'Sector 3']

export function CircuitPanel({
  circuitKey,
  year,
  name,
  detail,
}: {
  circuitKey: number
  year: number
  name: string
  detail: string
}) {
  const q = useCircuitMap(circuitKey, year)
  const record = useTask(`record:v1:${circuitKey}`, DAY, () => loadLapRecord(circuitKey))
  const [sel, setSel] = useState<number | null>(null)
  const map = q.data

  // Which corners fall in which sector, for the "Turns 4–9" line.
  const cornersBySector = useMemo(() => {
    if (!map?.sectors) return null
    const n = map.points.length
    const [s0, s1, s2] = map.sectors
    const fwd = (i: number) => (i - s0 + n) % n
    const out: number[][] = [[], [], []]
    for (const c of map.corners) {
      let bi = 0
      let bd = Infinity
      map.points.forEach(([x, y], i) => {
        const d = (x - c.x) ** 2 + (y - c.y) ** 2
        if (d < bd) {
          bd = d
          bi = i
        }
      })
      const f = fwd(bi)
      out[f < fwd(s1) ? 0 : f < fwd(s2) ? 1 : 2].push(c.n)
    }
    return out
  }, [map])

  const g = map ? geometry(map) : null
  const sectors = map?.sectors
  const segs = map ? sectorPaths(map) : null
  const turns = sel != null && cornersBySector?.[sel]?.length ? cornersBySector[sel] : null
  const facts = TRACK[circuitKey]

  return (
    <Panel title={name} aside={detail} className="cpanel">
      <div className="cpanel__map">
        {map && g ? (
          <svg viewBox={g.viewBox} role="img" aria-label={`Map of ${name}${segs ? ' in three sectors' : ''}`}>
            <Grid g={g} />
            {segs ? (
              segs.map((pts, i) => (
                <path
                  key={i}
                  className={`cmap__sector cmap__sector--${i + 1}${sel === i ? ' is-selected' : ''}${sel != null && sel !== i ? ' is-dim' : ''}`}
                  d={toPath(pts)}
                />
              ))
            ) : (
              <path className="cmap__sector cmap__sector--plain" d={`${toPath(map.points)}Z`} />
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
            {sectors && (
              <rect
                className="cmap__line-mark"
                x={map.points[sectors[0]][0] - g.size * 0.008}
                y={map.points[sectors[0]][1] - g.size * 0.03}
                width={g.size * 0.016}
                height={g.size * 0.06}
              />
            )}
          </svg>
        ) : q.loading ? (
          <div className="cpanel__wait" aria-busy="true">Drawing the circuit…</div>
        ) : (
          <div className="cpanel__wait">Circuit map not available.</div>
        )}
      </div>

      {segs && (
        <div className="cpanel__sectors" role="group" aria-label="Highlight a sector">
          {SECTOR_NAMES.map((label, i) => (
            <button
              key={label}
              type="button"
              className={`cpanel__sector is-s${i + 1}`}
              aria-pressed={sel === i}
              aria-label={label}
              onClick={() => setSel(sel === i ? null : i)}
            >
              S{i + 1}
            </button>
          ))}
          <span className="cpanel__turns mono" aria-live="polite">
            {sel != null && (turns ? `T${turns[0]}${turns.length > 1 ? `–T${turns.at(-1)}` : ''}` : SECTOR_NAMES[sel])}
          </span>
        </div>
      )}

      <dl className="cpanel__sheet">
        <div>
          <dt className="label">Length</dt>
          <dd className="mono">{facts ? `${facts.km.toFixed(3)} km` : '—'}</dd>
        </div>
        <div>
          <dt className="label">Race laps</dt>
          <dd className="mono">{facts ? facts.laps : '—'}</dd>
        </div>
        <div>
          <dt className="label">Lap record</dt>
          <dd className="mono accent">{record.data ? fmtDuration(record.data.time) : record.loading ? '…' : '—'}</dd>
        </div>
        <div>
          <dt className="label">Record holder</dt>
          <dd>
            {record.data ? (
              <>
                {record.data.driver} <span className="mono cpanel__year">{record.data.year}</span>
              </>
            ) : (
              '—'
            )}
          </dd>
        </div>
      </dl>
    </Panel>
  )
}
