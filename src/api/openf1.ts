// Typed OpenF1 queries with their cache policy.
// Past seasons never change, so they are cached forever; the current season
// is refreshed after a short TTL (shown instantly from cache meanwhile).

import { buildUrl, FOREVER, HOUR, MINUTE, type Params } from './client'
import type {
  ChampionshipDriver,
  ChampionshipTeam,
  Driver,
  Lap,
  Meeting,
  Session,
  SessionResult,
} from './types'

export interface Query<T> {
  url: string
  /** Cached data younger than this is used without a network request. */
  maxAge: number
  /** Phantom field so the hook can infer the response type. */
  readonly __type?: T
}

const currentYear = () => new Date().getFullYear()

function seasonMaxAge(year: number): number {
  return year < currentYear() ? FOREVER : HOUR
}

function query<T>(path: string, params: Params, maxAge: number): Query<T> {
  return { url: buildUrl(path, params), maxAge }
}

export const queries = {
  meetings: (year: number) =>
    query<Meeting[]>('meetings', { year }, seasonMaxAge(year)),

  meeting: (meetingKey: number) => query<Meeting[]>('meetings', { meeting_key: meetingKey }, HOUR),

  sessions: (year: number) =>
    query<Session[]>('sessions', { year }, seasonMaxAge(year)),

  championshipDrivers: (sessionKey: number, final: boolean) =>
    query<ChampionshipDriver[]>(
      'championship_drivers',
      { session_key: sessionKey },
      final ? FOREVER : HOUR,
    ),

  championshipTeams: (sessionKey: number, final: boolean) =>
    query<ChampionshipTeam[]>(
      'championship_teams',
      { session_key: sessionKey },
      final ? FOREVER : HOUR,
    ),

  sessionResult: (sessionKey: number, final: boolean) =>
    query<SessionResult[]>(
      'session_result',
      { session_key: sessionKey },
      final ? FOREVER : 5 * MINUTE,
    ),

  /** Every top-3 finish across a range of meetings (one request for a whole season). */
  podiums: (year: number, firstMeeting: number, lastMeeting: number) =>
    query<SessionResult[]>(
      'session_result',
      { 'position<=': 3, 'meeting_key>=': firstMeeting, 'meeting_key<=': lastMeeting },
      seasonMaxAge(year),
    ),

  /** Entry-list rows for specific driver numbers across a range of meetings. */
  driversByNumber: (numbers: number[], firstMeeting: number, lastMeeting: number, year: number) =>
    query<Driver[]>(
      'drivers',
      { driver_number: numbers, 'meeting_key>=': firstMeeting, 'meeting_key<=': lastMeeting },
      seasonMaxAge(year),
    ),

  /** One driver's championship rows for a season (one per Race/Sprint). */
  driverProgress: (driverNumber: number, firstMeeting: number, lastMeeting: number, year: number) =>
    query<ChampionshipDriver[]>(
      'championship_drivers',
      { driver_number: driverNumber, 'meeting_key>=': firstMeeting, 'meeting_key<=': lastMeeting },
      seasonMaxAge(year),
    ),

  /** One driver's results for a season (includes practice; filter by session). */
  driverResults: (driverNumber: number, firstMeeting: number, lastMeeting: number, year: number) =>
    query<SessionResult[]>(
      'session_result',
      { driver_number: driverNumber, 'meeting_key>=': firstMeeting, 'meeting_key<=': lastMeeting },
      seasonMaxAge(year),
    ),

  /** One team's championship rows for a season. */
  teamProgress: (teamName: string, firstMeeting: number, lastMeeting: number, year: number) =>
    query<ChampionshipTeam[]>(
      'championship_teams',
      { team_name: teamName, 'meeting_key>=': firstMeeting, 'meeting_key<=': lastMeeting },
      seasonMaxAge(year),
    ),

  /** Every lap of one driver in one session. */
  laps: (sessionKey: number, driverNumber: number, final: boolean) =>
    query<Lap[]>('laps', { session_key: sessionKey, driver_number: driverNumber }, final ? FOREVER : MINUTE * 10),

  drivers: (sessionKey: number) =>
    query<Driver[]>('drivers', { session_key: sessionKey }, FOREVER),
}
