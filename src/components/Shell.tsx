import { useCallback, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { HeaderContext, type HeaderInfo } from '../lib/header'
import { useSeason } from '../season'
import { BarsIcon, CalendarIcon, ChevronDownIcon, ChevronLeftIcon, HomeIcon } from './Icons'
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
  { to: '/', label: 'Home', Icon: HomeIcon, end: true },
  { to: '/standings', label: 'Standings', Icon: BarsIcon, end: false },
  { to: '/calendar', label: 'Calendar', Icon: CalendarIcon, end: false },
]

const DETAIL = /^\/(race|driver|team)\//

export function Shell() {
  const [header, setHeader] = useState<HeaderInfo>({ title: 'Parc Fermé' })
  const set = useCallback((h: HeaderInfo) => setHeader(h), [])
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const detail = DETAIL.test(pathname)

  return (
    <div className="shell">
      <header className="shell__header">
        {header.back ? (
          <button
            className="shell__back"
            aria-label="Back"
            onClick={() => ((window.history.state?.idx ?? 0) > 0 ? navigate(-1) : navigate(header.back!))}
          >
            <ChevronLeftIcon />
          </button>
        ) : (
          <span className="shell__mark" aria-hidden="true">
            PF
          </span>
        )}
        <span className="shell__title">
          <b>{header.title}</b>
          {header.sub && <b className="shell__sub">{header.sub}</b>}
        </span>
        {header.right != null ? <span className="shell__right">{header.right}</span> : <SeasonPicker />}
      </header>
      <div className="shell__notch" aria-hidden="true" />

      <HeaderContext.Provider value={set}>
        <main key={pathname} className={`shell__main${detail ? ' is-detail' : ''}`}>
          <Outlet />
        </main>
      </HeaderContext.Provider>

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
