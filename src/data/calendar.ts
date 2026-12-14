// Derives the season calendar from raw OpenF1 meetings + sessions.
// Pure functions: easy to reason about and reuse on Home (phase 4).

import type { Driver, Meeting, Session, SessionResult } from '../api/types'

export type RoundState = 'completed' | 'live' | 'next' | 'upcoming' | 'cancelled'
export type SessionState = 'completed' | 'live' | 'next' | 'upcoming' | 'cancelled'

export interface WeekendSession {
  session: Session
  start: Date
  end: Date
  state: SessionState
  /** Short label: FP1, SQ, Sprint, Quali, Race, Day 1 … */
  short: string
}

export interface Round {
  meeting: Meeting
  /** Championship round number; null for cancelled meetings and testing. */
  round: number | null
  isTesting: boolean
  isSprint: boolean
  start: Date
  end: Date
  state: RoundState
  sessions: WeekendSession[]
  /** The main Race session, when it exists. */
  race: Session | undefined
}

export interface SeasonCalendar {
  rounds: Round[]
  testing: Round[]
  next: Round | undefined
  /** The last round whose Race has finished. */
  lastCompleted: Round | undefined
}

const SHORT: Record<string, string> = {
  'Practice 1': 'FP1',
  'Practice 2': 'FP2',
  'Practice 3': 'FP3',
  'Sprint Qualifying': 'SQ',
  'Sprint Shootout': 'SQ',
  Qualifying: 'Quali',
  Sprint: 'Sprint',
  Race: 'Race',
}

export const isTestingMeeting = (m: Meeting) => /testing/i.test(m.meeting_name)

function sessionState(s: Session, start: Date, end: Date, now: Date): SessionState {
  if (s.is_cancelled) return 'cancelled'
  if (now >= end) return 'completed'
  if (now >= start) return 'live'
  return 'upcoming'
}

export function buildCalendar(meetings: Meeting[], sessions: Session[], now: Date): SeasonCalendar {
  const byMeeting = new Map<number, Session[]>()
  for (const s of sessions) {
    const list = byMeeting.get(s.meeting_key) ?? []
    list.push(s)
    byMeeting.set(s.meeting_key, list)
  }

  const sorted = [...meetings].sort((a, b) => a.date_start.localeCompare(b.date_start))
  let roundNo = 0
  const all: Round[] = sorted.map((meeting) => {
    const isTesting = isTestingMeeting(meeting)
    const raw = (byMeeting.get(meeting.meeting_key) ?? []).sort((a, b) => a.date_start.localeCompare(b.date_start))
    const weekend: WeekendSession[] = raw.map((s) => {
      const start = new Date(s.date_start)
      const end = new Date(s.date_end)
      return {
        session: s,
        start,
        end,
        state: meeting.is_cancelled ? 'cancelled' : sessionState(s, start, end, now),
        short: SHORT[s.session_name] ?? s.session_name,
      }
    })
    // First upcoming session of a weekend is its "next" session.
    const firstUpcoming = weekend.find((w) => w.state === 'upcoming')
    if (firstUpcoming && !weekend.some((w) => w.state === 'live')) firstUpcoming.state = 'next'

    const start = weekend[0]?.start ?? new Date(meeting.date_start)
    const end = weekend.at(-1)?.end ?? new Date(meeting.date_end)
    const race = raw.find((s) => s.session_name === 'Race')
    const round = !isTesting && !meeting.is_cancelled ? ++roundNo : null

    let state: RoundState
    if (meeting.is_cancelled) state = 'cancelled'
    else if (now >= end) state = 'completed'
    else if (now >= start) state = 'live'
    else state = 'upcoming'

    return {
      meeting,
      round,
      isTesting,
      isSprint: raw.some((s) => s.session_name === 'Sprint'),
      start,
      end,
      state,
      sessions: weekend,
      race,
    }
  })

  const rounds = all.filter((r) => !r.isTesting)
  const testing = all.filter((r) => r.isTesting)

  // "Next" is the live weekend if one is running, otherwise the first upcoming one.
  const next = rounds.find((r) => r.state === 'live') ?? rounds.find((r) => r.state === 'upcoming')
  if (next && next.state === 'upcoming') next.state = 'next'

  const lastCompleted = [...rounds]
    .reverse()
    .find((r) => r.state !== 'cancelled' && r.race && now >= new Date(r.race.date_end))

  return { rounds, testing, next, lastCompleted }
}

/** P1–P3 of each Race session, keyed by meeting_key. */
export function podiumsByMeeting(results: SessionResult[], rounds: Round[]): Map<number, SessionResult[]> {
  const raceKeys = new Set(rounds.map((r) => r.race?.session_key).filter(Boolean))
  const map = new Map<number, SessionResult[]>()
  for (const r of results) {
    if (r.position == null || r.position > 3 || !raceKeys.has(r.session_key)) continue
    const list = map.get(r.meeting_key) ?? []
    list.push(r)
    map.set(r.meeting_key, list)
  }
  for (const list of map.values()) list.sort((a, b) => a.position! - b.position!)
  return map
}

export function driversByNumber(drivers: Driver[]): Map<number, Driver> {
  return new Map(drivers.map((d) => [d.driver_number, d]))
}

/** Results are treated as final (cached forever) two days after the session ends. */
export function isFinal(end: Date | string, now = new Date()): boolean {
  return now.getTime() - new Date(end).getTime() > 2 * 24 * 60 * 60 * 1000
}
