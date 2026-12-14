// The selected season's calendar, with race podiums and a driver lookup.

import { useMemo } from 'react'
import { queries } from '../api/openf1'
import { useQuery, type QueryState } from '../api/useQuery'
import { useNow } from '../lib/useNow'
import type { SessionResult } from '../api/types'
import { buildCalendar, driversByNumber, podiumsByMeeting } from './calendar'

export function useSeasonCalendar(season: number) {
  const now = useNow()
  const meetings = useQuery(queries.meetings(season))
  const sessions = useQuery(queries.sessions(season))

  const calendar = useMemo(
    () => (meetings.data && sessions.data ? buildCalendar(meetings.data, sessions.data, now) : undefined),
    [meetings.data, sessions.data, now],
  )

  const keys = meetings.data?.map((m) => m.meeting_key) ?? []
  const podiumsQ = useQuery(
    keys.length ? queries.podiums(season, Math.min(...keys), Math.max(...keys)) : null,
  )
  // Names and team colours come from the latest completed race's entry list.
  const lookupSession = calendar?.lastCompleted?.race?.session_key
  const driversQ = useQuery(lookupSession ? queries.drivers(lookupSession) : null)

  const podiums = useMemo(
    () =>
      calendar && podiumsQ.data
        ? podiumsByMeeting(podiumsQ.data, calendar.rounds)
        : new Map<number, SessionResult[]>(),
    [calendar, podiumsQ.data],
  )
  const winners = useMemo(
    () => new Map([...podiums].flatMap(([k, list]) => (list[0]?.position === 1 ? [[k, list[0]] as const] : []))),
    [podiums],
  )
  const drivers = useMemo(() => driversByNumber(driversQ.data ?? []), [driversQ.data])

  // Report the first failing / loading base query to the screen.
  const status: QueryState<unknown> = meetings.error || meetings.loading ? meetings : sessions

  return { calendar, podiums, winners, drivers, status, now }
}
