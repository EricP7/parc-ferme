// Top three of a session as three punched stubs.

import { queries } from '../api/openf1'
import type { SessionResult } from '../api/types'
import { useQuery } from '../api/useQuery'
import { isFinal, type WeekendSession } from '../data/calendar'
import { fmtDuration, fmtGap, teamColour } from '../lib/format'
import { Skeleton } from './Status'
import './Podium.css'

const isQuali = (name: string) => /qualifying|shootout/i.test(name)

/** Qualifying: best time from the last segment the driver reached. */
function qualiTime(r: SessionResult): string {
  const times = Array.isArray(r.duration) ? r.duration : [r.duration]
  const last = [...times].reverse().find((t) => t != null)
  return last == null ? '' : fmtDuration(last)
}

export function Podium({ session }: { session: WeekendSession }) {
  const key = session.session.session_key
  const results = useQuery(queries.sessionResult(key, isFinal(session.end)))
  const drivers = useQuery(queries.drivers(key))

  if (results.loading) return <Skeleton rows={3} />
  const top = (results.data ?? [])
    .filter((r) => r.position != null && r.position <= 3)
    .sort((a, b) => a.position! - b.position!)
  if (!top.length) return <p className="empty">Results not published yet.</p>

  const byNumber = new Map((drivers.data ?? []).map((d) => [d.driver_number, d]))
  const quali = isQuali(session.session.session_name)

  return (
    <ol className="podium">
      {top.map((r) => {
        const d = byNumber.get(r.driver_number)
        const name = d ? d.last_name.charAt(0) + d.last_name.slice(1).toLowerCase() : `#${r.driver_number}`
        const detail = quali
          ? qualiTime(r)
          : r.position === 1
            ? fmtDuration(Array.isArray(r.duration) ? r.duration[0] : r.duration)
            : fmtGap(Array.isArray(r.gap_to_leader) ? r.gap_to_leader[0] : r.gap_to_leader)
        return (
          <li key={r.driver_number} className="podium__stub">
            <span className="podium__punch" aria-hidden="true" />
            <span className="podium__pos">P{r.position}</span>
            <span className="podium__name">
              <span className="swatch" style={{ background: teamColour(d?.team_colour) }} aria-hidden="true" />
              {name}
            </span>
            <span className="podium__detail">{detail}</span>
          </li>
        )
      })}
    </ol>
  )
}
