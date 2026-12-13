// Championship standings for a season, after its latest completed Race or Sprint.
// Movement (▲/▼) is measured against the start of that round's weekend, so on a
// sprint weekend it covers both the Sprint and the Race.

import { useMemo, useState } from 'react'
import { queries } from '../api/openf1'
import type { Driver, Session } from '../api/types'
import { useQuery, type QueryState } from '../api/useQuery'
import { isFinal, type Round } from './calendar'
import { useSeasonCalendar } from './useSeasonCalendar'

export interface DriverStanding {
  position: number
  number: number
  driver: Driver | undefined
  points: number
  /** Positive = places gained since the start of the round. */
  change: number
}

export interface TeamStanding {
  position: number
  team: string
  colour: string | null
  points: number
  change: number
  drivers: Driver[]
}

/** Points-scoring sessions that have finished, newest first. */
function pointsSessions(rounds: Round[], now: Date): { session: Session; round: Round }[] {
  const out: { session: Session; round: Round }[] = []
  for (const round of rounds) {
    if (round.state === 'cancelled') continue
    for (const w of round.sessions) {
      if (w.session.session_type === 'Race' && !w.session.is_cancelled && now >= w.end) {
        out.push({ session: w.session, round })
      }
    }
  }
  return out.sort((a, b) => b.session.date_end.localeCompare(a.session.date_end))
}

export function useStandings(season: number) {
  const { calendar, status: calStatus, now, winners } = useSeasonCalendar(season)
  const candidates = useMemo(() => (calendar ? pointsSessions(calendar.rounds, now) : []), [calendar, now])

  // Championship data can lag a session by a little: fall back to the previous one if empty.
  const [skipped, setSkipped] = useState({ season, n: 0 })
  const skip = skipped.season === season ? skipped.n : 0
  const pick = candidates[skip]
  const final = pick ? isFinal(pick.session.date_end, now) : false
  const key = pick?.session.session_key

  const driversQ = useQuery(key ? queries.championshipDrivers(key, final) : null)
  const teamsQ = useQuery(key ? queries.championshipTeams(key, final) : null)
  const entryQ = useQuery(key ? queries.drivers(key) : null)

  // On a sprint weekend, the round started before the Sprint.
  const sprint = pick?.round.sessions.find((w) => w.session.session_name === 'Sprint')
  const roundStartKey =
    sprint && sprint.session.session_key !== key && now >= sprint.end ? sprint.session.session_key : undefined
  const startDriversQ = useQuery(roundStartKey ? queries.championshipDrivers(roundStartKey, final) : null)
  const startTeamsQ = useQuery(roundStartKey ? queries.championshipTeams(roundStartKey, final) : null)

  // Adjusting state during render (not in an effect) avoids an extra commit.
  if (driversQ.data && driversQ.data.length === 0 && !driversQ.refreshing && skip < Math.min(3, candidates.length - 1)) {
    setSkipped({ season, n: skip + 1 })
  }

  // Drivers who scored but weren't in the latest entry list (substitutes, replaced drivers).
  const entry = useMemo(() => new Map((entryQ.data ?? []).map((d) => [d.driver_number, d])), [entryQ.data])
  const missing = (driversQ.data ?? []).filter((r) => entryQ.data && !entry.has(r.driver_number))
  const firstKey = calendar?.rounds[0]?.meeting.meeting_key
  const missingQ = useQuery(
    missing.length && firstKey && pick
      ? queries.driversByNumber(
          missing.map((m) => m.driver_number),
          firstKey,
          pick.round.meeting.meeting_key,
          season,
        )
      : null,
  )

  const lookup = useMemo(() => {
    const map = new Map<number, Driver>()
    // Older entries first so the latest entry for each number wins.
    for (const d of [...(missingQ.data ?? [])].sort((a, b) => a.session_key - b.session_key)) {
      map.set(d.driver_number, d)
    }
    for (const d of entryQ.data ?? []) map.set(d.driver_number, d)
    return map
  }, [missingQ.data, entryQ.data])

  const drivers = useMemo<DriverStanding[] | undefined>(() => {
    if (!driversQ.data?.length) return undefined
    const start = new Map((startDriversQ.data ?? []).map((r) => [r.driver_number, r.position_start]))
    return [...driversQ.data]
      .sort((a, b) => a.position_current - b.position_current)
      .map((r) => {
        const before = roundStartKey ? start.get(r.driver_number) : r.position_start
        return {
          position: r.position_current,
          number: r.driver_number,
          driver: lookup.get(r.driver_number),
          points: r.points_current,
          change: before ? before - r.position_current : 0,
        }
      })
  }, [driversQ.data, startDriversQ.data, roundStartKey, lookup])

  const teams = useMemo<TeamStanding[] | undefined>(() => {
    if (!teamsQ.data?.length) return undefined
    const start = new Map((startTeamsQ.data ?? []).map((r) => [r.team_name, r.position_start]))
    const roster = new Map<string, Driver[]>()
    for (const d of entryQ.data ?? []) {
      if (!d.team_name) continue
      roster.set(d.team_name, [...(roster.get(d.team_name) ?? []), d])
    }
    return [...teamsQ.data]
      .sort((a, b) => a.position_current - b.position_current)
      .map((r) => {
        const before = roundStartKey ? start.get(r.team_name) : r.position_start
        const members = roster.get(r.team_name) ?? []
        return {
          position: r.position_current,
          team: r.team_name,
          colour: members[0]?.team_colour ?? null,
          points: r.points_current,
          change: before ? before - r.position_current : 0,
          drivers: members,
        }
      })
  }, [teamsQ.data, startTeamsQ.data, roundStartKey, entryQ.data])

  // What the screen should report while loading or failing.
  let status: QueryState<unknown> = calStatus
  if (!calStatus.loading && !calStatus.error && key) status = driversQ

  return {
    drivers,
    teams,
    teamsStatus: teamsQ as QueryState<unknown>,
    status,
    after: pick?.round,
    afterSession: pick?.session,
    /** True when the season has no finished points session yet. */
    noneYet: !!calendar && candidates.length === 0,
    calendar,
    now,
    winners,
    lookup,
  }
}
