// Shared loading / error / offline states for data-backed screens.

import type { QueryState } from '../api/useQuery'
import './Status.css'

export function Skeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton__row" style={{ width: `${92 - ((i * 17) % 30)}%` }} />
      ))}
    </div>
  )
}

const timeFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' })

/**
 * Renders the right state for a query: skeleton while loading, an error card
 * with retry when there is nothing to show, or a small note when the data
 * shown is an older saved copy because the refresh failed.
 */
export function QueryStatus<T>({
  state,
  what,
  rows,
}: {
  state: QueryState<T>
  /** What failed to load, e.g. "the 2026 calendar". */
  what: string
  rows?: number
}) {
  if (state.loading) return <Skeleton rows={rows} />

  if (state.error && state.data === undefined) {
    const offline = typeof navigator !== 'undefined' && !navigator.onLine
    return (
      <div className="status-card" role="alert">
        <p className="status-card__title">Couldn't load {what}</p>
        <p className="status-card__body">
          {offline
            ? "You're offline and it hasn't been saved on this phone yet."
            : 'OpenF1 did not respond. It may be busy; try again in a moment.'}
        </p>
        <button className="button" onClick={state.retry}>
          Try again
        </button>
      </div>
    )
  }

  if (state.error && state.savedAt) {
    return (
      <p className="status-note" role="status">
        Can't refresh right now. Showing data saved {timeFmt.format(state.savedAt)}.{' '}
        <button className="status-note__retry" onClick={state.retry}>
          Retry
        </button>
      </p>
    )
  }

  return null
}
