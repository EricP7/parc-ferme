import { useEffect, useState } from 'react'

// Development only: open the app with ?now=2026-07-25T14:00:00Z to pretend it's
// that moment (the clock keeps running from there). Ignored in production builds.
const offset = (() => {
  if (!import.meta.env.DEV) return 0
  const fake = new URLSearchParams(window.location.search).get('now')
  const t = fake ? Date.parse(fake) : NaN
  return Number.isNaN(t) ? 0 : t - Date.now()
})()

export const currentTime = () => new Date(Date.now() + offset)

/** Current time, re-rendered every `intervalMs` and when the app returns to the foreground. */
export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(currentTime)
  useEffect(() => {
    const tick = () => setNow(currentTime())
    const id = setInterval(tick, intervalMs)
    const onVisible = () => document.visibilityState === 'visible' && tick()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [intervalMs])
  return now
}
