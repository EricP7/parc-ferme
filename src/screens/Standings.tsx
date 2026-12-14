// Standings: the yellow leader card, Drivers / Teams tabs, and the classification as rows
// (position, team stripe, name + team, places gained / lost, points, gap, points tick bar).

import type { CSSProperties } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ChangeIcon } from '../components/Icons'
import { Stripe } from '../components/Panel'
import { seasonTicks } from '../data/seasonTicks'
import { QueryStatus } from '../components/Status'
import { Ticks } from '../components/Ticks'
import { useStandings, type DriverStanding, type TeamStanding } from '../data/useStandings'
import { useHeader } from '../lib/header'
import { fmtPoints, shortGpName, surname, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './Standings.css'

const pos2 = (n: number) => String(n).padStart(2, '0')
const TICKS = 20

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
  team: string
  points: number
}

/** Classification rows. `bars` adds the points tick bar and the gap to the leader. */
function StandingsList({ rows, label, bars = true }: { rows: Row[]; label: string; bars?: boolean }) {
  const navigate = useNavigate()
  const lead = rows[0]?.points || 1
  return (
    <ol className="st" aria-label={label}>
      {rows.map((r) => (
        <li
          key={r.key}
          className={`st__row${r.position === 1 ? ' is-lead' : ''}${bars ? '' : ' st__row--short'}`}
          onClick={() => navigate(r.to)}
        >
          <span className="st__pos">P{pos2(r.position)}</span>
          <Stripe colour={r.colour} />
          <span className="st__who">
            <Link to={r.to} className="st__name" onClick={(e) => e.stopPropagation()}>
              {r.name}
            </Link>
            {r.team && <small>{r.team}</small>}
          </span>
          <Change value={r.change} />
          <span className="st__pts">
            {fmtPoints(r.points)}
            {bars && <small>{r.position === 1 ? 'Leader' : `-${fmtPoints(lead - r.points)}`}</small>}
          </span>
          {bars && (
            <span className="st__bar" style={{ '--team': r.colour } as CSSProperties}>
              <Ticks total={TICKS} on={Math.max(1, Math.round((r.points / lead) * TICKS))} thin />
            </span>
          )}
        </li>
      ))}
    </ol>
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
    team: s.driver?.team_name ?? '',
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
    team: '',
    points: s.points,
  }))

export function DriverTable({ list, bars }: { list: DriverStanding[]; bars?: boolean }) {
  return <StandingsList rows={driverRows(list)} label="Drivers' championship" bars={bars} />
}

export function TeamTable({ list, bars }: { list: TeamStanding[]; bars?: boolean }) {
  return <StandingsList rows={teamRows(list)} label="Teams' championship" bars={bars} />
}

export function StandingsScreen() {
  const { season } = useSeason()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'teams' ? 'teams' : 'drivers'
  const st = useStandings(season)
  const after = st.after
  const done = !!(after && st.calendar && st.calendar.next === undefined && st.calendar.lastCompleted === after)
  useHeader({
    title: 'Standings',
    sub: after ? `After R${after.round} · ${shortGpName(after.meeting.meeting_name)}` : `${season}`,
  })

  const rows = view === 'drivers' ? (st.drivers ? driverRows(st.drivers) : null) : st.teams ? teamRows(st.teams) : null
  const leader = rows?.[0]
  const second = rows?.[1]
  const t = st.calendar ? seasonTicks(st.calendar.rounds) : null

  return (
    <section className="screen standings">
      <h1 className="visually-hidden">Standings {season}</h1>
      {st.noneYet ? (
        <p className="empty panel">The {season} championship starts after the first race.</p>
      ) : (
        <>
          {leader && (
            <section className="hero">
              <div className="hero__row">
                <h2 className="label">
                  {done ? (view === 'drivers' ? 'World champion' : "Constructors' champion") : 'Championship leader'}
                </h2>
                <span className="pill">
                  <i aria-hidden="true" />
                  {done ? 'Final' : after?.round ? `R${after.round}` : season}
                </span>
              </div>
              <Link to={leader.to} className="huge huge--name">
                {leader.name}
              </Link>
              <div className="hero__row">
                <span className="mid">{fmtPoints(leader.points)} pts</span>
                {second && <span className="mid">+{fmtPoints(leader.points - second.points)} to P2</span>}
              </div>
              {t && (
                <>
                  <Ticks total={t.total} on={t.done} label={`${t.done} of ${t.total} rounds done`} />
                  <div className="hero__row hero__row--small">
                    <span>{t.done ? `R${t.done} done` : 'Season start'}</span>
                    <span>{t.total - t.done ? `${t.total - t.done} to go` : 'Complete'}</span>
                  </div>
                </>
              )}
            </section>
          )}

          <div className="tabs" role="tablist" aria-label="Championship">
            {(['drivers', 'teams'] as const).map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                className="tabs__tab"
                onClick={() => setParams(v === 'teams' ? { view: 'teams' } : {}, { replace: true })}
              >
                {v === 'drivers' ? 'Drivers' : 'Teams'}
              </button>
            ))}
          </div>

          <section className="panel st-card">
            <header className="panel__head">
              <h2 className="label">{view === 'drivers' ? 'Drivers' : 'Teams'}</h2>
              <span className="panel__value">Pts · gap</span>
            </header>
            <QueryStatus state={view === 'teams' ? st.teamsStatus : st.status} what={`the ${season} standings`} rows={10} />
            {rows && <StandingsList key={view} rows={rows} label={view === 'drivers' ? "Drivers' championship" : "Teams' championship"} />}
          </section>
        </>
      )}
    </section>
  )
}
