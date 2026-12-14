import { NavLink, Outlet } from 'react-router-dom'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { useSeason } from '../season'
import { CalendarIcon, GaugeIcon, ChevronDownIcon, PodiumIcon } from './Icons'
import './Shell.css'

function SeasonPicker() {
  const { season, seasons, setSeason } = useSeason()
  return (
    <label className="season-picker">
      <span className="visually-hidden">Season</span>
      <span className="season-picker__value" aria-hidden="true">
        {season}
        <ChevronDownIcon />
      </span>
      {/* Native select on top: iOS shows its own picker wheel. */}
      <select value={season} onChange={(e) => setSeason(Number(e.target.value))}>
        {seasons.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </label>
  )
}

const tabs = [
  { to: '/', label: 'Home', Icon: GaugeIcon, end: true },
  { to: '/standings', label: 'Standings', Icon: PodiumIcon, end: false },
  { to: '/calendar', label: 'Calendar', Icon: CalendarIcon, end: false },
]

/** Green while any session is running; otherwise a dim dot. */
function LiveDot() {
  const { season } = useSeason()
  const { calendar } = useSeasonCalendar(season)
  const live = !!calendar?.rounds.some((r) => r.sessions.some((s) => s.state === 'live'))
  return <span className={`shell__dot${live ? ' is-live' : ''}`} title={live ? 'Session live' : undefined} aria-hidden="true" />
}

export function Shell() {
  return (
    <div className="shell">
      <header className="shell__header">
        <span className="shell__brand">
          <LiveDot />
          Parc Fermé
        </span>
        <SeasonPicker />
      </header>

      <main className="shell__main">
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="Main">
        {tabs.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className="tabbar__tab">
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
