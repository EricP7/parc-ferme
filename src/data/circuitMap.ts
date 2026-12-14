// Circuit map with its three timing sectors, and the circuit's lap record.
//
// Outline + numbered corners: MultiViewer's public circuit data (same circuit_key and
// coordinate system as OpenF1). Sector boundaries are not published anywhere, so they are
// derived from one clean race lap: OpenF1 gives the lap's sector times, and `location` gives
// where the car was at the end of S1 and S2; those points are snapped to the outline.
// A circuit MultiViewer doesn't know (e.g. a new venue) is drawn from that same lap's positions.

import { buildUrl, fetchCached } from '../api/client'
import type { Session } from '../api/types'
import { LAP_RECORDS, type LapRecord } from './circuits'

export interface CircuitMap {
  /** Outline, already rotated to the broadcast orientation. */
  points: [number, number][]
  /** Corner label: the number plus MultiViewer's letter for split corners ("1A"). */
  corners: { n: number; label: string; x: number; y: number }[]
  /** Outline indexes where S1 starts (the line), S2 starts and S3 starts; null when no lap could be measured. */
  sectors: [number, number, number] | null
}

interface Lap {
  session_key: number
  driver_number: number
  lap_number: number
  date_start: string | null
  lap_duration: number | null
  duration_sector_1: number | null
  duration_sector_2: number | null
  is_pit_out_lap: boolean
}

interface Loc {
  date: string
  x: number
  y: number
}

interface MvCircuit {
  x: number[]
  y: number[]
  rotation: number
  corners: { number: number; letter?: string | null; trackPosition: { x: number; y: number } }[]
}

const MV = 'https://api.multiviewer.app/api/v1/circuits'
const DAY = 24 * 60 * 60 * 1000
/** OpenF1 has position and lap data from 2023. */
const FIRST_DATA_YEAR = 2023

/** OpenF1 compares dates without a zone suffix. */
const iso = (ms: number) => new Date(ms).toISOString().replace('Z', '')

async function multiviewer(circuitKey: number, year: number): Promise<MvCircuit | null> {
  for (const y of [year, year - 1, year - 2]) {
    const d = await fetchCached<MvCircuit | []>(`${MV}/${circuitKey}/${y}`).catch(() => null)
    if (d && !Array.isArray(d) && d.x?.length > 20) return d
  }
  return null
}

/** Finished Race sessions at a circuit with OpenF1 data, newest first. */
export async function racesAt(circuitKey: number, fromYear = FIRST_DATA_YEAR): Promise<Session[]> {
  const sessions = await fetchCached<Session[]>(buildUrl('sessions', { circuit_key: circuitKey, session_name: 'Race' }), DAY)
  const now = Date.now()
  return sessions
    .filter((s) => !s.is_cancelled && s.year >= Math.max(fromYear, FIRST_DATA_YEAR) && new Date(s.date_end).getTime() < now)
    .sort((a, b) => b.date_start.localeCompare(a.date_start))
}

async function cleanLap(sessionKey: number): Promise<Lap | undefined> {
  for (const lapNumber of [12, 22, 6]) {
    const laps = await fetchCached<Lap[]>(buildUrl('laps', { session_key: sessionKey, lap_number: lapNumber }))
    const ok = laps
      .filter((l) => l.date_start && l.lap_duration && l.duration_sector_1 && l.duration_sector_2 && !l.is_pit_out_lap)
      .sort((a, b) => a.lap_duration! - b.lap_duration!)
    if (ok.length) return ok[0]
  }
  return undefined
}

function locations(lap: Lap, from: number, to: number): Promise<Loc[]> {
  return fetchCached<Loc[]>(
    buildUrl('location', {
      session_key: lap.session_key,
      driver_number: lap.driver_number,
      'date>=': iso(from),
      'date<=': iso(to),
    }),
  )
}

function closestInTime(locs: Loc[], t: number): Loc | undefined {
  let best: Loc | undefined
  let bestD = Infinity
  for (const l of locs) {
    const d = Math.abs(new Date(l.date).getTime() - t)
    if (d < bestD) {
      best = l
      bestD = d
    }
  }
  return best
}

function nearestIndex(points: [number, number][], p: { x: number; y: number }): number {
  let best = 0
  let bestD = Infinity
  points.forEach(([x, y], i) => {
    const d = (x - p.x) ** 2 + (y - p.y) ** 2
    if (d < bestD) {
      best = i
      bestD = d
    }
  })
  return best
}

function rotate(points: [number, number][], deg: number): [number, number][] {
  const r = (deg * Math.PI) / 180
  const cos = Math.cos(r)
  const sin = Math.sin(r)
  // Screen y grows downwards: flip y so the map isn't mirrored.
  return points.map(([x, y]) => [Math.round(x * cos - y * sin), Math.round(-(x * sin + y * cos))])
}

/** Sector start indexes from one lap, or null when the lap's position data doesn't make sense. */
async function measureSectors(lap: Lap, outline: [number, number][]): Promise<[number, number, number] | null> {
  const start = new Date(lap.date_start!).getTime()
  const s1 = start + lap.duration_sector_1! * 1000
  const s2 = s1 + lap.duration_sector_2! * 1000
  const at = async (t: number) => closestInTime(await locations(lap, t - 600, t + 600).catch((): Loc[] => []), t)
  const [p0, pa, pb] = await Promise.all([at(start), at(s1), at(s2)])
  if (!p0 || !pa || !pb) return null
  const [i0, ia, ib] = [p0, pa, pb].map((p) => nearestIndex(outline, p))
  // Sanity: boundaries in driving order, each sector a plausible share of the lap.
  const n = outline.length
  const fa = ((ia - i0 + n) % n) / n
  const fb = ((ib - i0 + n) % n) / n
  if (fa < 0.12 || fa > 0.6 || fb < fa + 0.12 || fb > 0.88) return null
  return [i0, ia, ib]
}

export async function loadCircuitMap(circuitKey: number, year: number): Promise<CircuitMap | null> {
  const [mv, races] = await Promise.all([multiviewer(circuitKey, year), racesAt(circuitKey).catch((): Session[] => [])])

  let raw: [number, number][] | null = mv ? mv.x.map((x, i) => [x, mv.y[i]]) : null
  let sectors: [number, number, number] | null = null

  // Newest race first; fall back to older ones when a lap's position data is unusable.
  for (const race of races.slice(0, 3)) {
    const lap = await cleanLap(race.session_key).catch(() => undefined)
    if (!lap) continue
    if (!raw) {
      // No published outline: trace this lap's own positions.
      const start = new Date(lap.date_start!).getTime()
      const locs = await locations(lap, start, start + lap.lap_duration! * 1000).catch((): Loc[] => [])
      if (locs.length < 40) continue
      raw = locs.map((l) => [l.x, l.y])
    }
    sectors = await measureSectors(lap, raw)
    if (sectors) break
  }

  if (!raw) return null
  const deg = mv?.rotation ?? 0
  const points = rotate(raw, deg)
  const corners = (mv?.corners ?? []).map((c) => {
    const [[x, y]] = rotate([[c.trackPosition.x, c.trackPosition.y]], deg)
    return { n: c.number, label: `${c.number}${c.letter ?? ''}`, x, y }
  })
  return { points, corners, sectors }
}

export interface CircuitRecord extends LapRecord {
  /** True when the record came from OpenF1 lap data rather than the hand-kept table. */
  fromData: boolean
}

interface DriverRow {
  first_name: string
  last_name: string
}

const titleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase()

/** The official lap record, checked against race laps since the table was written. */
export async function loadLapRecord(circuitKey: number): Promise<CircuitRecord | null> {
  const base = LAP_RECORDS[circuitKey]
  let best: CircuitRecord | null = base ? { ...base, fromData: false } : null
  const races = await racesAt(circuitKey, base?.since ?? FIRST_DATA_YEAR)
  for (const race of races) {
    const laps = await fetchCached<Lap[]>(
      buildUrl('laps', { session_key: race.session_key, 'lap_duration<': best ? best.time : 600 }),
    )
    const fastest = laps
      .filter((l) => l.lap_duration && l.lap_duration > 30)
      .sort((a, b) => a.lap_duration! - b.lap_duration!)[0]
    if (!fastest || (best && fastest.lap_duration! >= best.time)) continue
    const [d] = await fetchCached<DriverRow[]>(
      buildUrl('drivers', { session_key: race.session_key, driver_number: fastest.driver_number }),
    )
    best = {
      time: fastest.lap_duration!,
      driver: d ? `${d.first_name} ${titleCase(d.last_name)}` : `#${fastest.driver_number}`,
      year: race.year,
      since: best?.since ?? race.year,
      fromData: true,
    }
  }
  return best
}
