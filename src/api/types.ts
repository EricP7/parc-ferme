// Shapes returned by the OpenF1 API (only the fields the app uses).

export interface Meeting {
  meeting_key: number
  meeting_name: string
  meeting_official_name: string
  location: string
  country_name: string
  country_code: string
  country_flag: string | null
  circuit_key: number
  circuit_short_name: string
  circuit_image: string | null
  gmt_offset: string
  date_start: string
  date_end: string
  year: number
  is_cancelled: boolean
}

export type SessionType = 'Practice' | 'Qualifying' | 'Race' | string

export interface Session {
  session_key: number
  meeting_key: number
  session_type: SessionType
  session_name: string
  date_start: string
  date_end: string
  year: number
  is_cancelled: boolean
}

export interface ChampionshipDriver {
  session_key: number
  meeting_key: number
  driver_number: number
  position_start: number | null
  position_current: number
  points_start: number | null
  points_current: number
}

export interface ChampionshipTeam {
  session_key: number
  meeting_key: number
  team_name: string
  position_start: number | null
  position_current: number
  points_start: number | null
  points_current: number
}

export interface SessionResult {
  session_key: number
  meeting_key: number
  driver_number: number
  position: number | null
  points: number | null
  number_of_laps: number | null
  /** Seconds. Qualifying: [Q1, Q2, Q3]. */
  duration: number | (number | null)[] | null
  /** Seconds or "+N LAP(S)". Qualifying: [Q1, Q2, Q3]. */
  gap_to_leader: number | string | (number | string | null)[] | null
  dnf: boolean
  dns: boolean
  dsq: boolean
}

export interface Driver {
  session_key: number
  meeting_key: number
  driver_number: number
  full_name: string
  first_name: string
  last_name: string
  name_acronym: string
  broadcast_name: string
  team_name: string | null
  team_colour: string | null
  headshot_url: string | null
}

/** One lap of one driver (OpenF1 `laps`). */
export interface Lap {
  session_key: number
  driver_number: number
  lap_number: number
  date_start: string | null
  /** Seconds; null for laps without a full timing (out-laps, aborted laps). */
  lap_duration: number | null
  duration_sector_1: number | null
  duration_sector_2: number | null
  duration_sector_3: number | null
  is_pit_out_lap: boolean
}
