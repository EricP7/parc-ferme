// Points over a season, one step per completed round.

import type { Round } from './calendar'

interface ChampRow {
  session_key: number
  points_current: number
  position_current: number
}

export interface ProgressPoint {
  round: Round
  /** Championship points after this round. */
  total: number
  /** Points scored at this round (Sprint + Race). */
  gained: number
  position: number | null
}

/**
 * Turns championship rows (one per Race/Sprint session) into one point per round.
 * Rows from outside the season are ignored. A round with no row (e.g. the driver
 * didn't take part) carries the previous total forward.
 */
export function buildProgress(rows: ChampRow[], rounds: Round[]): ProgressPoint[] {
  const bySession = new Map(rows.map((r) => [r.session_key, r]))
  const out: ProgressPoint[] = []
  let total = 0
  let position: number | null = null

  for (const round of rounds) {
    if (round.state === 'cancelled' || round.isTesting) continue
    const sessionRows = round.sessions
      .filter((s) => s.session.session_type === 'Race')
      .map((s) => bySession.get(s.session.session_key))
      .filter((r): r is ChampRow => !!r)
    const finished = round.sessions.some((s) => s.session.session_type === 'Race' && s.state === 'completed')
    if (!finished) continue

    const latest = sessionRows.at(-1)
    const newTotal = latest ? latest.points_current : total
    if (latest) position = latest.position_current
    out.push({ round, total: newTotal, gained: newTotal - total, position })
    total = newTotal
  }
  return out
}

/** Meeting-key range covering a season's rounds (for range queries). */
export function meetingRange(rounds: Round[]): [number, number] | null {
  const keys = rounds.map((r) => r.meeting.meeting_key)
  return keys.length ? [Math.min(...keys), Math.max(...keys)] : null
}
