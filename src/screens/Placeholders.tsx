// Phase 1 placeholders. Each screen is replaced in its own build phase (PLAN.md §7).

import { queries } from '../api/openf1'
import { useQuery } from '../api/useQuery'
import { QueryStatus } from '../components/Status'
import { useSeason } from '../season'
import './Placeholders.css'

function Pending({ title, phase, children }: { title: string; phase: number; children?: React.ReactNode }) {
  return (
    <section className="pending">
      <h1 className="screen-title">{title}</h1>
      {children}
      <p className="pending__note">This screen is built in phase {phase}.</p>
    </section>
  )
}

export function HomeScreen() {
  return <Pending title="Home" phase={4} />
}

export function StandingsScreen() {
  return <Pending title="Standings" phase={3} />
}

export function CalendarScreen() {
  const { season } = useSeason()
  const meetings = useQuery(queries.meetings(season))
  const data = meetings.data ?? []
  const testing = data.filter((m) => /testing/i.test(m.meeting_name)).length
  const rounds = data.length - testing
  const cancelled = data.filter((m) => m.is_cancelled).length

  return (
    <Pending title="Calendar" phase={2}>
      <QueryStatus state={meetings} what={`the ${season} calendar`} rows={2} />
      {meetings.data && (
        <dl className="pending__facts">
          <div>
            <dt>Rounds</dt>
            <dd>{rounds}</dd>
          </div>
          <div>
            <dt>Testing</dt>
            <dd>{testing}</dd>
          </div>
          <div>
            <dt>Cancelled</dt>
            <dd>{cancelled}</dd>
          </div>
        </dl>
      )}
    </Pending>
  )
}
