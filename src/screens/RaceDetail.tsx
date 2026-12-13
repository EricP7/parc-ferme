import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { queries } from '../api/openf1'
import { useQuery } from '../api/useQuery'
import { ChevronLeftIcon } from '../components/Icons'
import { Results } from '../components/Results'
import { Schedule } from '../components/Schedule'
import { QueryStatus, Skeleton } from '../components/Status'
import { Flag } from '../components/Ticket'
import type { Round, WeekendSession } from '../data/calendar'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { fmtCountdown, fmtDateRange, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './RaceDetail.css'

const TAB_ORDER = ['Race', 'Sprint', 'Qualifying', 'Sprint Qualifying', 'Sprint Shootout']
const TAB_LABEL: Record<string, string> = {
  'Sprint Qualifying': 'Sprint Quali',
  'Sprint Shootout': 'Sprint Quali',
  Qualifying: 'Quali',
}

function resultSessions(round: Round): WeekendSession[] {
  return round.sessions
    .filter((s) => TAB_ORDER.includes(s.session.session_name) && (s.state === 'completed' || s.state === 'live'))
    .sort((a, b) => TAB_ORDER.indexOf(a.session.session_name) - TAB_ORDER.indexOf(b.session.session_name))
}

function BackLink() {
  const navigate = useNavigate()
  return (
    <button
      className="back"
      onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/calendar'))}
    >
      <ChevronLeftIcon />
      Back
    </button>
  )
}

function HeroStub({ round, now, winnerName, winnerColour }: {
  round: Round
  now: Date
  winnerName?: string
  winnerColour?: string | null
}) {
  if (round.state === 'cancelled') return <span className="stamp">VOID</span>
  const roundLabel = round.round ? `R${String(round.round).padStart(2, '0')}` : round.isTesting ? 'Test' : '—'
  let line: React.ReactNode = null
  if (round.state === 'completed' && winnerName) {
    line = (
      <span className="stub__sub hero-stub__winner">
        <span className="swatch" style={{ background: teamColour(winnerColour) }} />
        {winnerName}
      </span>
    )
  } else if (round.state === 'next') {
    const first = round.sessions.find((s) => s.state === 'next')
    if (first) line = <span className="stub__sub">in {fmtCountdown(first.start, now)}</span>
  } else if (round.state === 'live') {
    line = <span className="stub__sub">This weekend</span>
  }
  return (
    <>
      {round.state === 'completed' && <span className="punch" aria-hidden="true" />}
      <span className="stub__label">Round</span>
      <span className="stub__value hero-stub__round">{roundLabel}</span>
      {line}
    </>
  )
}

export function RaceDetailScreen() {
  const meetingKey = Number(useParams().meetingKey)
  const meetingQ = useQuery(Number.isFinite(meetingKey) ? queries.meeting(meetingKey) : null)
  const year = meetingQ.data?.[0]?.year
  const { season } = useSeason()
  const { calendar, winners, drivers, status, now } = useSeasonCalendar(year ?? season)
  const [tab, setTab] = useState<number | null>(null)

  const round = calendar
    ? [...calendar.rounds, ...calendar.testing].find((r) => r.meeting.meeting_key === meetingKey)
    : undefined

  if (meetingQ.loading || (year && !calendar && !status.error)) {
    return (
      <section className="race">
        <BackLink />
        <Skeleton rows={6} />
      </section>
    )
  }

  if (!round) {
    return (
      <section className="race">
        <BackLink />
        {meetingQ.error || status.error ? (
          <QueryStatus state={meetingQ.error ? meetingQ : status} what="this race" />
        ) : (
          <div className="status-card">
            <p className="status-card__title">Race not found</p>
            <p className="status-card__body">This race isn't in the OpenF1 calendar.</p>
            <Link className="button" to="/calendar" style={{ display: 'inline-grid', placeItems: 'center' }}>
              Open calendar
            </Link>
          </div>
        )}
      </section>
    )
  }

  const m = round.meeting
  const tabs = resultSessions(round)
  // Default tab: the most recently finished result session.
  const latest = [...tabs].sort((a, b) => b.end.getTime() - a.end.getTime())[0]
  const active = tabs.find((t) => t.session.session_key === tab) ?? latest
  const winner = winners.get(m.meeting_key)
  const winnerDriver = winner ? drivers.get(winner.driver_number) : undefined

  return (
    <section className="race">
      <BackLink />

      <header className={`ticket ticket--hero ticket--${round.state}`}>
        <div className="ticket__main hero__main">
          {m.circuit_image && <img className="hero__circuit" src={m.circuit_image} alt="" aria-hidden="true" />}
          <div className="hero__text">
            <div className="hero__flagline">
              <Flag src={m.country_flag} country={m.country_name} />
              <span>{m.country_name}</span>
              {round.isSprint && <span className="tag">Sprint</span>}
            </div>
            <h1 className="hero__name">{m.meeting_name}</h1>
            <p className="hero__meta">
              {m.circuit_short_name}
              {m.location && m.location !== m.circuit_short_name ? ` · ${m.location}` : ''}
            </p>
            <p className="hero__meta hero__dates">{fmtDateRange(round.start, round.end)}</p>
          </div>
        </div>
        <div className="ticket__stub">
          <HeroStub
            round={round}
            now={now}
            winnerName={winnerDriver?.name_acronym ?? (winner ? `#${winner.driver_number}` : undefined)}
            winnerColour={winnerDriver?.team_colour}
          />
        </div>
      </header>

      <h2 className="section-title">Schedule</h2>
      <div className="panel">
        <Schedule sessions={round.sessions} now={now} />
        <p className="panel__note">Times in your local time zone.</p>
      </div>

      {tabs.length > 0 && active && (
        <>
          <h2 className="section-title">Results</h2>
          {tabs.length > 1 && (
            <div className="segmented" role="tablist" aria-label="Session">
              {tabs.map((t) => (
                <button
                  key={t.session.session_key}
                  role="tab"
                  aria-selected={t === active}
                  className="segmented__item"
                  onClick={() => setTab(t.session.session_key)}
                >
                  {TAB_LABEL[t.session.session_name] ?? t.session.session_name}
                </button>
              ))}
            </div>
          )}
          <div role="tabpanel" aria-label={active.session.session_name}>
            <Results key={active.session.session_key} session={active} />
          </div>
        </>
      )}

      {round.state === 'cancelled' && (
        <p className="race__note">This round was cancelled. It doesn't count toward the championship.</p>
      )}
    </section>
  )
}
