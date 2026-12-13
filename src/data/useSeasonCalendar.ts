// The selected season's calendar, with race winners and a driver lookup.

import { useMemo } from 'react'
import { queries } from '../api/openf1'
import { useQuery, type QueryState } from '../api/useQuery'
import { useNow } from '../lib/useNow'
import { buildCalendar, driversByNumber, winnersByMeeting } from './calendar'

export function useSeasonCalendar(season: number) {
  const now = useNow()
  const meetings = useQuery(queries.meetings(season))
  const sessions = useQuery(queries.sessions(season))

  const calendar = useMemo(
    () => (meetings.data && sessions.data ? buildCalendar(meetings.data, sessions.data, now) : undefined),
    [meetings.data, sessions.data, now],
  )

  const keys = meetings.data?.map((m) => m.meeting_key) ?? []
  const winnersQ = useQuery(
    keys.length ? queries.winners(season, Math.min(...keys), Math.max(...keys)) : null,
  )
  // Names and team colours come from the latest completed race's entry list.
  const lookupSession = calendar?.lastCompleted?.race?.session_key
  const driversQ = useQuery(lookupSession ? queries.drivers(lookupSession) : null)

  const winners = useMemo(
    () => (calendar && winnersQ.data ? winnersByMeeting(winnersQ.data, calendar.rounds) : new Map()),
    [calendar, winnersQ.data],
  )
  const drivers = useMemo(() => driversByNumber(driversQ.data ?? []), [driversQ.data])

  // Report the first failing / loading base query to the screen.
  const status: QueryState<unknown> = meetings.error || meetings.loading ? meetings : sessions

  return { calendar, winners, drivers, status, now }
}
