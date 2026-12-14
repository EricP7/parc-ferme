import { Link, useSearchParams } from 'react-router-dom'
import type { Driver } from '../api/types'
import { ChangeIcon, ChevronRightIcon } from '../components/Icons'
import { Plate } from '../components/Plate'
import { QueryStatus } from '../components/Status'
import { useStandings, type DriverStanding, type TeamStanding } from '../data/useStandings'
import { fmtPoints, shortGpName, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './Standings.css'

function Change({ value }: { value: number }) {
  if (!value) return <span className="st__change" aria-hidden="true" />
  const up = value > 0
  return (
    <span className={`st__change ${up ? 'is-up' : 'is-down'}`}>
      <ChangeIcon dir={up ? 'up' : 'down'} />
      {Math.abs(value)}
      <span className="visually-hidden">{up ? ' places gained' : ' places lost'}</span>
    </span>
  )
}

const displayName = (d: Driver | undefined, n: number) =>
  d ? `${d.first_name} ${d.last_name.charAt(0)}${d.last_name.slice(1).toLowerCase()}` : `Driver #${n}`

export function DriverRow({ s }: { s: DriverStanding }) {
  return (
    <li>
      <Link to={`/driver/${s.number}`} className="st__row">
        <Plate tone={s.position === 1 ? 'yellow' : 'row'} className="st__pos">{s.position}</Plate>
        <Change value={s.change} />
        <span className="team-tab" style={{ background: teamColour(s.driver?.team_colour) }} aria-hidden="true" />
        <span className="st__name">
          <b>{displayName(s.driver, s.number)}</b>
          <small>{s.driver?.team_name ?? '—'}</small>
        </span>
        <span className="st__pts">{fmtPoints(s.points)}</span>
        <ChevronRightIcon className="st__chev" />
      </Link>
    </li>
  )
}

export function TeamRow({ s }: { s: TeamStanding }) {
  const names = s.drivers.map((d) => d.last_name.charAt(0) + d.last_name.slice(1).toLowerCase()).join(' · ')
  return (
    <li>
      <Link to={`/team/${encodeURIComponent(s.team)}`} className="st__row">
        <Plate tone={s.position === 1 ? 'yellow' : 'row'} className="st__pos">{s.position}</Plate>
        <Change value={s.change} />
        <span className="team-tab" style={{ background: teamColour(s.colour) }} aria-hidden="true" />
        <span className="st__name">
          <b>{s.team}</b>
          {names && <small>{names}</small>}
        </span>
        <span className="st__pts">{fmtPoints(s.points)}</span>
        <ChevronRightIcon className="st__chev" />
      </Link>
    </li>
  )
}

export function StandingsScreen() {
  const { season } = useSeason()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') === 'teams' ? 'teams' : 'drivers'
  const st = useStandings(season)

  const after = st.after
  const afterLabel = after
    ? `After ${after.round ? `R${after.round} ` : ''}${shortGpName(after.meeting.meeting_name)}${
        st.afterSession?.session_name === 'Sprint' ? ' Sprint' : ''
      }`
    : undefined
  const done = after && st.calendar && st.calendar.next === undefined && st.calendar.lastCompleted === after

  return (
    <section className="standings">
      <div className="screen-head">
        <h1 className="screen-title">Standings</h1>
        {afterLabel && <p className="screen-head__sub">{done ? `Final · ${season}` : afterLabel}</p>}
      </div>

      <div className="segmented" role="tablist" aria-label="Championship">
        {(['drivers', 'teams'] as const).map((v) => (
          <button
            key={v}
            role="tab"
            aria-selected={view === v}
            className="segmented__item"
            onClick={() => setParams(v === 'teams' ? { view: 'teams' } : {}, { replace: true })}
          >
            {v === 'drivers' ? 'Drivers' : 'Teams'}
          </button>
        ))}
      </div>

      {st.noneYet ? (
        <p className="empty">The {season} championship starts after the first race.</p>
      ) : (
        <>
          <QueryStatus state={view === 'teams' ? st.teamsStatus : st.status} what={`the ${season} standings`} rows={10} />
          {view === 'drivers' && st.drivers && (
            <ol className="st" aria-label="Drivers' championship">
              {st.drivers.map((s) => (
                <DriverRow key={s.number} s={s} />
              ))}
            </ol>
          )}
          {view === 'teams' && st.teams && (
            <ol className="st" aria-label="Teams' championship">
              {st.teams.map((s) => (
                <TeamRow key={s.team} s={s} />
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  )
}
