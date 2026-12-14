// The season: the yellow next-round card, then two tabs.
// Results: every finished round newest first as a podium card (P2 · P1 · P3), cancelled rounds
// struck through in place, pre-season testing last. Ahead: a row per round still to come.

import { Link, useSearchParams } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import { Stripe } from '../components/Panel'
import { seasonTicks } from '../data/seasonTicks'
import { QueryStatus } from '../components/Status'
import { Ticks } from '../components/Ticks'
import type { Round } from '../data/calendar'
import { fanName } from '../data/circuits'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { useHeader } from '../lib/header'
import { fmtCountdown, fmtDateRange, fmtDayMonth, fmtDuration, fmtGap, shortGpName, surname, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './Calendar.css'

const r2 = (n: number | null | undefined) => (n ? `R${String(n).padStart(2, '0')}` : '—')
const upper = (s: string) => s.toUpperCase()

/** Race time without thousandths: 1:26:14.802 → 1:26:14. */
const raceTime = (s: number | null | undefined) => fmtDuration(s).replace(/\.\d+$/, '')
const first = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v)

function Podium({ results, drivers }: { results: SessionResult[]; drivers: Map<number, Driver> }) {
  const byPos = (p: number) => results.find((r) => r.position === p)
  const order = [2, 1, 3].map(byPos).filter((r): r is SessionResult => !!r)
  return (
    <ol className="podium" aria-label="Podium">
      {order.map((r) => {
        const d = drivers.get(r.driver_number)
        const p = r.position!
        const value = p === 1 ? raceTime(first(r.duration) as number | null) : fmtGap(first(r.gap_to_leader) as number | string | null)
        return (
          <li key={r.driver_number} className={`podium__step is-p${p}`} value={p}>
            <span className="podium__pos">P{p}</span>
            <span className="podium__who">
              <Stripe colour={teamColour(d?.team_colour)} />
              <span>{d ? surname(d.last_name) : `#${r.driver_number}`}</span>
            </span>
            <span className="podium__value">{value}</span>
          </li>
        )
      })}
    </ol>
  )
}

function FinishedRound({ round, podium, drivers }: { round: Round; podium?: SessionResult[]; drivers: Map<number, Driver> }) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  return (
    <Link to={`/race/${m.meeting_key}`} className="panel cal-card" aria-label={`Round ${round.round}, ${m.meeting_name}`}>
      <header className="cal-card__head">
        <h3 className="cal-card__name">
          <span className="cal-card__rnd">{r2(round.round)}</span> {shortGpName(m.meeting_name)}
          {round.isSprint && <span className="tag">Sprint</span>}
        </h3>
        <span className="label">{upper(fmtDayMonth(race?.start ?? round.end))}</span>
      </header>
      {podium && podium.length > 0 ? <Podium results={podium} drivers={drivers} /> : <p className="empty">Result not published yet.</p>}
    </Link>
  )
}

function RoundRow({ round }: { round: Round }) {
  const m = round.meeting
  const cancelled = round.state === 'cancelled'
  return (
    <li>
      <Link to={`/race/${m.meeting_key}`} className={`cal-row is-${round.state}${round.isTesting ? ' is-testing' : ''}`}>
        <span className="cal-row__pos">{round.isTesting ? 'Pre' : r2(round.round)}</span>
        <span className="cal-row__main">
          <span className="cal-row__name">
            {cancelled ? <s>{shortGpName(m.meeting_name)}</s> : shortGpName(m.meeting_name)}
            {round.isSprint && !cancelled && <span className="tag">Sprint</span>}
          </span>
          <small>{round.isTesting ? m.location : fanName(m.circuit_key, m.circuit_short_name)}</small>
        </span>
        {cancelled ? <span className="cal-row__void">Cancelled</span> : <span className="cal-row__side">{upper(fmtDateRange(round.start, round.end))}</span>}
      </Link>
    </li>
  )
}

function NextRoundHero({ round, rounds, now }: { round: Round; rounds: Round[]; now: Date }) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  const live = round.sessions.find((s) => s.state === 'live')
  const t = seasonTicks(rounds, round)
  const cancelled = rounds.filter((r) => r.state === 'cancelled').length
  return (
    <Link to={`/race/${m.meeting_key}`} className="hero cal-hero">
      <div className="hero__row">
        <h2 className="label">Next round · R{round.round}</h2>
        {live ? (
          <span className="pill is-live">
            <i aria-hidden="true" />
            Live · {live.short}
          </span>
        ) : (
          <span className="pill">
            <i aria-hidden="true" />
            {round.state === 'live' ? 'This weekend' : upper(fmtDateRange(round.start, round.end))}
          </span>
        )}
      </div>
      <span className="huge huge--name">{shortGpName(m.meeting_name)}</span>
      <div className="hero__row">
        <span className="mid">
          {race?.state === 'live' ? 'Race live' : race && race.start > now ? `Race in ${fmtCountdown(race.start, now)}` : ''}
        </span>
        <span className="mid">{upper(fmtDateRange(round.start, round.end))}</span>
      </div>
      <Ticks total={t.total} on={t.done} current={t.current} label={`Round ${round.round} of ${t.total}`} />
      <div className="hero__row hero__row--small">
        <span>
          {t.done} done{cancelled ? ` · ${cancelled} cancelled` : ''}
        </span>
        <span>{t.total - t.done} to go</span>
      </div>
    </Link>
  )
}

function SeasonDoneHero({ season, rounds }: { season: number; rounds: Round[] }) {
  const t = seasonTicks(rounds)
  return (
    <section className="hero">
      <div className="hero__row">
        <h2 className="label">{season} season</h2>
        <span className="pill">
          <i aria-hidden="true" />
          {t.done === t.total ? 'Complete' : 'No races ahead'}
        </span>
      </div>
      <span className="huge">
        {t.done} rounds
      </span>
      <Ticks total={t.total} on={t.done} label={`${t.done} of ${t.total} rounds done`} />
    </section>
  )
}

export function CalendarScreen() {
  const { season } = useSeason()
  const { calendar, podiums, drivers, status, now } = useSeasonCalendar(season)
  const [params, setParams] = useSearchParams()

  const rounds = calendar?.rounds ?? []
  const total = rounds.filter((r) => r.round).length
  useHeader({ title: 'Calendar', sub: total ? `${season} · ${total} rounds` : `${season}` })

  const next = rounds.find((r) => r.state === 'next' || r.state === 'live')
  // Finished (and cancelled-in-the-past) rounds, newest first; then everything still to come.
  const past = rounds.filter((r) => r.state === 'completed' || (r.state === 'cancelled' && r.end < now)).reverse()
  const ahead = rounds.filter((r) => r.state === 'upcoming' || (r.state === 'cancelled' && r.end >= now))
  const done = past.filter((r) => r.state === 'completed').length
  const tab = params.get('tab') === 'ahead' || (done === 0 && ahead.length > 0 && params.get('tab') !== 'results') ? 'ahead' : 'results'

  // Consecutive cancelled rounds share one card.
  const blocks: (Round | Round[])[] = []
  for (const r of past) {
    const prev = blocks.at(-1)
    if (r.state === 'cancelled') {
      if (Array.isArray(prev)) prev.push(r)
      else blocks.push([r])
    } else blocks.push(r)
  }

  return (
    <section className="screen calendar">
      <h1 className="visually-hidden">{season} calendar</h1>
      <QueryStatus state={status} what={`the ${season} calendar`} rows={6} />
      {calendar && rounds.length === 0 && <p className="panel empty">No races published for {season} yet.</p>}

      {calendar && rounds.length > 0 && (
        <>
          {next ? <NextRoundHero round={next} rounds={rounds} now={now} /> : <SeasonDoneHero season={season} rounds={rounds} />}

          <div className="tabs" role="tablist" aria-label="Rounds">
            <button
              role="tab"
              aria-selected={tab === 'results'}
              className="tabs__tab"
              onClick={() => setParams({}, { replace: true })}
            >
              Results · {done}
            </button>
            <button
              role="tab"
              aria-selected={tab === 'ahead'}
              className="tabs__tab"
              onClick={() => setParams({ tab: 'ahead' }, { replace: true })}
            >
              Ahead · {ahead.filter((r) => r.state !== 'cancelled').length}
            </button>
          </div>

          <div key={tab} role="tabpanel" className="cal-list-wrap">
            {tab === 'results' ? (
              <>
                {past.length === 0 && <p className="panel empty">No rounds finished yet.</p>}
                {blocks.map((b) =>
                  Array.isArray(b) ? (
                    <ol key={b[0].meeting.meeting_key} className="panel cal-list">
                      {b.map((r) => (
                        <RoundRow key={r.meeting.meeting_key} round={r} />
                      ))}
                    </ol>
                  ) : (
                    <FinishedRound key={b.meeting.meeting_key} round={b} podium={podiums.get(b.meeting.meeting_key)} drivers={drivers} />
                  ),
                )}
                {calendar.testing.length > 0 && (
                  <ol className="panel cal-list" aria-label="Pre-season testing">
                    {calendar.testing.map((t) => (
                      <RoundRow key={t.meeting.meeting_key} round={t} />
                    ))}
                  </ol>
                )}
              </>
            ) : ahead.length ? (
              <ol className="panel cal-list">
                {ahead.map((r) => (
                  <RoundRow key={r.meeting.meeting_key} round={r} />
                ))}
              </ol>
            ) : (
              <p className="panel empty">No rounds left this season.</p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
