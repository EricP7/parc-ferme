// Each screen names itself in the shell header: two lines (title, grey subtitle),
// an optional back target, and a right-hand value (the season picker by default).

import { createContext, useContext, useEffect } from 'react'

export interface HeaderInfo {
  title: string
  sub?: string
  /** Detail screens: show a back chevron; this route is used when there is no history. */
  back?: string
  /** Right-hand text instead of the season picker. */
  right?: string
}

export const HeaderContext = createContext<(h: HeaderInfo) => void>(() => {})

export function useHeader(h: HeaderInfo) {
  const set = useContext(HeaderContext)
  const key = JSON.stringify(h)
  useEffect(() => {
    set(JSON.parse(key) as HeaderInfo)
  }, [key, set])
}
