// Top three of a session as plates: position, team tab, name, time or gap. P1 in yellow while fresh.

import { queries } from '../api/openf1'
import type { SessionResult } from '../api/types'
import { useQuery } from '../api/useQuery'
import { isFinal, type WeekendSession } from '../data/calendar'
import { fmtDuration, fmtGap, teamColour } from '../lib/format'
import { Plate } from './Plate'
import { Skeleton } from './Status'
import './ResultPlates.css'

const timed = (name: string) => /qualifying|shootout|practice/i.test(name)

/** Qualifying: the best time from the last segment reached. Practice: the best lap. */
function bestTime(r: SessionResult): number | null {
  const times = Array.isArray(r.duration) ? r.duration : [r.duration]
  return [...times].reverse().find((t) => t != null) ?? null
}

/** `fresh`: the result just happened, so P1 gets the yellow plate (it is "now"). */
export function ResultPlates({ session, fresh = false }: { session: WeekendSession; fresh?: boolean }) {
  const key = session.session.session_key
  const results = useQuery(queries.sessionResult(key, isFinal(session.end)))
  const drivers = useQuery(queries.drivers(key))

  if (results.loading) return <Skeleton rows={3} />
  const top = (results.data ?? [])
    .filter((r) => r.position != null && r.position <= 3)
    .sort((a, b) => a.position! - b.position!)
  if (!top.length) return <p className="empty">Results not published yet.</p>

  const byNumber = new Map((drivers.data ?? []).map((d) => [d.driver_number, d]))
  const lap = timed(session.session.session_name)
  const pole = lap ? bestTime(top[0]) : null

  return (
    <ol className="rplates">
      {top.map((r) => {
        const d = byNumber.get(r.driver_number)
        const name = d ? d.last_name.charAt(0) + d.last_name.slice(1).toLowerCase() : `#${r.driver_number}`
        let value: string
        if (lap) {
          const t = bestTime(r)
          value = r.position === 1 || t == null || pole == null ? fmtDuration(t) : `+${(t - pole).toFixed(3)}`
        } else {
          value =
            r.position === 1
              ? fmtDuration(Array.isArray(r.duration) ? r.duration[0] : r.duration)
              : fmtGap(Array.isArray(r.gap_to_leader) ? r.gap_to_leader[0] : r.gap_to_leader)
        }
        return (
          <li key={r.driver_number} className="rplate">
            <Plate tone={r.position === 1 && fresh ? 'yellow' : 'row'} className="rplate__pos">{`P${r.position}`}</Plate>
            <span className="team-tab" style={{ background: teamColour(d?.team_colour) }} aria-hidden="true" />
            <span className="rplate__name">
              <b>{name}</b>
              {d?.team_name && <small>{d.team_name}</small>}
            </span>
            <span className="rplate__value">{value}</span>
          </li>
        )
      })}
    </ol>
  )
}
