import { useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { queries, type Query } from '../api/openf1'
import { useQuery } from '../api/useQuery'
import { ChangeIcon } from '../components/Icons'
import { Panel, Stripe } from '../components/Panel'
import { QueryStatus } from '../components/Status'
import { TraceChart, type Trace } from '../components/TraceChart'
import type { Round } from '../data/calendar'
import { buildProgress, meetingRange } from '../data/progress'
import { useStandings, type DriverStanding, type TeamStanding } from '../data/useStandings'
import { fmtPoints, surname, teamCode, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './Standings.css'

const pos2 = (n: number) => String(n).padStart(2, '0')

function Change({ value }: { value: number }) {
  if (!value) return null
  const up = value > 0
  return (
    <span className={`st__change ${up ? 'is-up' : 'is-down'}`}>
      <ChangeIcon dir={up ? 'up' : 'down'} />
      {Math.abs(value)}
      <span className="visually-hidden">{up ? ' places gained' : ' places lost'}</span>
    </span>
  )
}

interface Row {
  key: string
  to: string
  position: number
  change: number
  colour: string
  name: string
  code: string
  points: number
}

/** Classification table: position, channel stripe + name + points bar, gap to the leader, points. */
function StandingsTable({ rows, label, gap = true }: { rows: Row[]; label: string; gap?: boolean }) {
  const navigate = useNavigate()
  const lead = rows[0]?.points || 1
  return (
    <table className="table st" aria-label={label}>
      <thead>
        <tr>
          <th scope="col">Pos</th>
          <th scope="col">{label.includes('Team') ? 'Team' : 'Driver'}</th>
          {gap && (
            <th scope="col" className="num">
              Gap
            </th>
          )}
          <th scope="col" className="num">
            Pts
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className={`is-link${r.position === 1 ? ' is-lead' : ''}`} onClick={() => navigate(r.to)}>
            <td className="pos">
              {pos2(r.position)}
              <Change value={r.change} />
            </td>
            <td className="st__who">
              <span className="who">
                <Stripe colour={r.colour} tall />
                <Link to={r.to} className="who__name" onClick={(e) => e.stopPropagation()}>
                  {r.name} <span className="who__code">{r.code}</span>
                </Link>
              </span>
              <span className="bar" aria-hidden="true">
                <i style={{ width: `${Math.max(2, (r.points / lead) * 100)}%`, '--team': r.colour } as React.CSSProperties} />
              </span>
            </td>
            {gap && <td className="num dim">{r.position === 1 ? '—' : `-${fmtPoints(lead - r.points)}`}</td>}
            <td className="num st__pts">{fmtPoints(r.points)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const driverRows = (list: DriverStanding[]): Row[] =>
  list.map((s) => ({
    key: String(s.number),
    to: `/driver/${s.number}`,
    position: s.position,
    change: s.change,
    colour: teamColour(s.driver?.team_colour),
    name: s.driver ? surname(s.driver.last_name) : `#${s.number}`,
    code: teamCode(s.driver?.team_name),
    points: s.points,
  }))

const teamRows = (list: TeamStanding[]): Row[] =>
  list.map((s) => ({
    key: s.team,
    to: `/team/${encodeURIComponent(s.team)}`,
    position: s.position,
    change: s.change,
    colour: teamColour(s.colour),
    name: s.team,
    code: '',
    points: s.points,
  }))

export function DriverTable({ list, gap }: { list: DriverStanding[]; gap?: boolean }) {
  return <StandingsTable rows={driverRows(list)} label="Drivers' championship" gap={gap} />
}

export function TeamTable({ list, gap }: { list: TeamStanding[]; gap?: boolean }) {
  return <StandingsTable rows={teamRows(list)} label="Teams' championship" gap={gap} />
}

/** Points traces for the top three drivers or teams. */
function useTopTraces(view: 'drivers' | 'teams', rounds: Round[], season: number, drivers?: DriverStanding[], teams?: TeamStanding[]) {
  const range = meetingRange(rounds)
  const d = view === 'drivers' ? (drivers ?? []).slice(0, 3) : []
  const t = view === 'teams' ? (teams ?? []).slice(0, 3) : []
  // Driver and team rows share the fields the trace needs.
  type Row = { session_key: number; points_current: number; position_current: number }
  const q = (i: number): Query<Row[]> | null =>
    range && d[i]
      ? queries.driverProgress(d[i].number, range[0], range[1], season)
      : range && t[i]
        ? queries.teamProgress(t[i].team, range[0], range[1], season)
        : null
  const q0 = useQuery(q(0))
  const q1 = useQuery(q(1))
  const q2 = useQuery(q(2))
  return useMemo<Trace[] | null>(() => {
    const data = [q0.data, q1.data, q2.data]
    const who: (DriverStanding | TeamStanding)[] = view === 'drivers' ? (drivers ?? []).slice(0, 3) : (teams ?? []).slice(0, 3)
    if (!who.length || data.slice(0, who.length).some((x) => !x)) return null
    return who.map((w, i) => {
      const isDriver = 'number' in w
      return {
        key: isDriver ? String(w.number) : w.team,
        code: isDriver ? (w.driver?.name_acronym ?? `#${w.number}`) : teamCode(w.team),
        colour: teamColour(isDriver ? w.driver?.team_colour : w.colour),
        points: buildProgress(data[i] ?? [], rounds),
      }
    })
  }, [q0.data, q1.data, q2.data, view, rounds, drivers, teams])
}

export function StandingsScreen() {
  const { season } = useSeason()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'teams' ? 'teams' : 'drivers'
  const st = useStandings(season)
  const rounds = useMemo(() => st.calendar?.rounds.filter((r) => r.round) ?? [], [st.calendar])
  const traces = useTopTraces(view, rounds, season, st.drivers, st.teams)

  const after = st.after
  const done = after && st.calendar && st.calendar.next === undefined && st.calendar.lastCompleted === after
  const upTo = after?.round ? `R01–R${pos2(after.round)}` : ''

  return (
    <section className="screen standings">
      <h1 className="visually-hidden">Standings {season}</h1>
      {st.noneYet ? (
        <p className="empty panel">The {season} championship starts after the first race.</p>
      ) : (
        <>
          <Panel title="Points trace" aside={<span className="accent">{done ? `FINAL ${season}` : upTo}</span>}>
            {traces ? (
              <TraceChart traces={traces} label={`Championship points by round for the top three ${view}, ${season}`} />
            ) : (
              <div className="trace trace--wait" aria-busy="true" />
            )}
          </Panel>

          <section className="panel">
            <div className="tabs" role="tablist" aria-label="Championship">
              {(['drivers', 'teams'] as const).map((v) => (
                <button
                  key={v}
                  role="tab"
                  aria-selected={view === v}
                  className="tabs__tab"
                  onClick={() => setParams(v === 'teams' ? { view: 'teams' } : {}, { replace: true })}
                >
                  {v === 'drivers' ? 'Drivers' : 'Constructors'}
                </button>
              ))}
            </div>
            <QueryStatus state={view === 'teams' ? st.teamsStatus : st.status} what={`the ${season} standings`} rows={10} />
            {view === 'drivers' && st.drivers && <DriverTable list={st.drivers} />}
            {view === 'teams' && st.teams && <TeamTable list={st.teams} />}
          </section>
        </>
      )}
    </section>
  )
}
