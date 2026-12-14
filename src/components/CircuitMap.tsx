// The circuit drawn from its real outline: three sector tones, numbered corners,
// and the start/finish line. A small version rides on the next-race board.

import { useMemo, useState } from 'react'
import { useTask } from '../api/useQuery'
import { loadCircuitMap, loadLapRecord, type CircuitMap as Map_ } from '../data/circuitMap'
import { fmtDuration } from '../lib/format'
import { Plate } from './Plate'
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

export function CircuitMini({ circuitKey, year }: { circuitKey: number; year: number }) {
  const q = useCircuitMap(circuitKey, year)
  if (!q.data) return <span className="cmap-mini cmap-mini--empty" aria-hidden="true" />
  const g = geometry(q.data)
  const start = q.data.points[q.data.sectors?.[0] ?? 0]
  return (
    <svg className="cmap-mini" viewBox={g.viewBox} aria-hidden="true">
      <path className="cmap__line" d={`${toPath(q.data.points)}Z`} />
      <circle className="cmap__start" cx={start[0]} cy={start[1]} r={g.size * 0.045} />
    </svg>
  )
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
  const segs = map && sectors ? [slice(map.points, sectors[0], sectors[1]), slice(map.points, sectors[1], sectors[2]), slice(map.points, sectors[2], sectors[0])] : null
  const turns = sel != null && cornersBySector?.[sel]?.length ? cornersBySector[sel] : null

  return (
    <section className="cpanel" aria-label={`Circuit: ${name}`}>
      <div className="cpanel__head">
        <h2 className="cpanel__name">{name}</h2>
        <p className="cpanel__detail">{detail}</p>
      </div>

      <div className="cpanel__map">
        {map && g ? (
          <svg viewBox={g.viewBox} role="img" aria-label={`Map of ${name}${segs ? ' in three sectors' : ''}`}>
            {segs ? (
              segs.map((pts, i) => (
                <path
                  key={i}
                  className={`cmap__sector cmap__sector--${i + 1}${sel === i ? ' is-selected' : ''}${sel != null && sel !== i ? ' is-dim' : ''}`}
                  d={toPath(pts)}
                />
              ))
            ) : (
              <path className="cmap__sector cmap__sector--1" d={`${toPath(map.points)}Z`} />
            )}
            {map.corners.map((c) => {
              // Push the number off the track at right angles to it, on the outside of the bend.
              const n = map.points.length
              let bi = 0
              let bd = Infinity
              map.points.forEach(([x, y], i) => {
                const d = (x - c.x) ** 2 + (y - c.y) ** 2
                if (d < bd) {
                  bd = d
                  bi = i
                }
              })
              const [ax, ay] = map.points[(bi - 4 + n) % n]
              const [bx, by] = map.points[(bi + 4) % n]
              let nx = -(by - ay)
              let ny = bx - ax
              const nl = Math.hypot(nx, ny) || 1
              nx /= nl
              ny /= nl
              if (nx * (c.x - g.cx) + ny * (c.y - g.cy) < 0) {
                nx = -nx
                ny = -ny
              }
              const off = g.size * 0.05
              return (
                <text
                  key={c.label}
                  className="cmap__corner"
                  x={c.x + nx * off}
                  y={c.y + ny * off}
                  fontSize={g.size * 0.046}
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {c.label}
                </text>
              )
            })}
            {sectors && (
              <rect
                className="cmap__line-mark"
                x={map.points[sectors[0]][0] - g.size * 0.012}
                y={map.points[sectors[0]][1] - g.size * 0.03}
                width={g.size * 0.024}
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
              className={`cpanel__sector cpanel__sector--${i + 1}`}
              aria-pressed={sel === i}
              onClick={() => setSel(sel === i ? null : i)}
            >
              <i aria-hidden="true" />S{i + 1}
            </button>
          ))}
          <span className="cpanel__turns" aria-live="polite">
            {sel != null && (turns ? `${turns.length > 1 ? 'Turns' : 'Turn'} ${turns[0]}${turns.length > 1 ? `–${turns.at(-1)}` : ''}` : SECTOR_NAMES[sel])}
          </span>
        </div>
      )}

      <div className="cpanel__record">
        <Plate tone="label" className="cpanel__record-label">
          Lap record
        </Plate>
        {record.data ? (
          <>
            <Plate className="cpanel__record-time">{fmtDuration(record.data.time)}</Plate>
            <span className="cpanel__holder">
              {record.data.driver}
              <small>{record.data.year}</small>
            </span>
          </>
        ) : (
          <span className="cpanel__holder">
            {record.loading ? '…' : 'No race here yet'}
          </span>
        )}
      </div>
    </section>
  )
}
