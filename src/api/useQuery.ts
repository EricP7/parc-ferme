// Stale-while-revalidate hook over the OpenF1 client.
// Shows cached data at once, refreshes in the background when it is older
// than the query's maxAge, and keeps showing cached data if the refresh fails.

import { useCallback, useEffect, useState } from 'react'
import { fetchFresh, readCache } from './client'
import type { Query } from './openf1'

export interface QueryState<T> {
  data: T | undefined
  /** True until the first data (cached or fresh) arrives. */
  loading: boolean
  /** Set when the network failed; data may still hold an older copy. */
  error: unknown
  /** When the data shown was saved. */
  savedAt: number | undefined
  /** True while a background refresh is running. */
  refreshing: boolean
  /** Fetch again from the network. */
  retry: () => void
}

type State<T> = Omit<QueryState<T>, 'retry'> & { url?: string }

const initial = { data: undefined, loading: true, error: undefined, savedAt: undefined, refreshing: false }

export function useQuery<T>(q: Query<T> | null): QueryState<T> {
  const url = q?.url
  const maxAge = q?.maxAge ?? 0
  const [state, setState] = useState<State<T>>({ ...initial, url })
  const [attempt, setAttempt] = useState(0)
  const retry = useCallback(() => setAttempt((n) => n + 1), [])

  // Reset synchronously when the query changes so stale data from another key is never shown.
  if (state.url !== url) {
    setState({ ...initial, loading: !!url, url })
  }

  useEffect(() => {
    if (!url) return
    let cancelled = false
    const update = (patch: Partial<State<T>>) => {
      if (!cancelled) setState((s) => (s.url === url ? { ...s, ...patch } : s))
    }

    ;(async () => {
      const cached = await readCache<T>(url)
      if (cached) update({ data: cached.data, savedAt: cached.savedAt, loading: false })
      if (cached && attempt === 0 && Date.now() - cached.savedAt < maxAge) return

      update({ refreshing: true })
      try {
        const data = await fetchFresh<T>(url)
        update({ data, savedAt: Date.now(), loading: false, error: undefined, refreshing: false })
      } catch (error) {
        update({ error, loading: false, refreshing: false })
      }
    })()

    return () => {
      cancelled = true
    }
  }, [url, maxAge, attempt])

  return { ...state, retry }
}
