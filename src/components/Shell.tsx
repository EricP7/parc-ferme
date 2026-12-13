import { NavLink, Outlet } from 'react-router-dom'
import { useSeason } from '../season'
import { CalendarIcon, ChevronDownIcon, PodiumIcon, TicketIcon } from './Icons'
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
  { to: '/', label: 'Home', Icon: TicketIcon, end: true },
  { to: '/standings', label: 'Standings', Icon: PodiumIcon, end: false },
  { to: '/calendar', label: 'Calendar', Icon: CalendarIcon, end: false },
]

export function Shell() {
  return (
    <div className="shell">
      <header className="shell__header">
        <span className="shell__brand">Parc Fermé</span>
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
