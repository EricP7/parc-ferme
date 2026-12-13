// Selected season, shared by every screen. Defaults to the current year;
// OpenF1 has data from 2023 onwards.

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'

export const FIRST_SEASON = 2023

export function availableSeasons(now = new Date()): number[] {
  const seasons: number[] = []
  for (let y = now.getFullYear(); y >= FIRST_SEASON; y--) seasons.push(y)
  return seasons
}

interface SeasonValue {
  season: number
  seasons: number[]
  setSeason: (year: number) => void
  isCurrent: boolean
}

const SeasonContext = createContext<SeasonValue | null>(null)

export function SeasonProvider({ children }: { children: ReactNode }) {
  const seasons = useMemo(() => availableSeasons(), [])
  const [season, setSeason] = useState(seasons[0])
  const value = useMemo(
    () => ({ season, seasons, setSeason, isCurrent: season === seasons[0] }),
    [season, seasons],
  )
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>
}

export function useSeason(): SeasonValue {
  const ctx = useContext(SeasonContext)
  if (!ctx) throw new Error('useSeason must be used inside <SeasonProvider>')
  return ctx
}
