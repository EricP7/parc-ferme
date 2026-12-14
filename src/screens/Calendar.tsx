// The season as a timing sheet: progress bar, the next round (amber), every finished round
// with its podium (P2 · P1 · P3 blocks), then every round still to come.

import { Link } from 'react-router-dom'
import type { Driver, SessionResult } from '../api/types'
import { Flag } from '../components/Flag'
import { Panel } from '../components/Panel'
import { QueryStatus } from '../components/Status'
import type { Round } from '../data/calendar'
import { fanName } from '../data/circuits'
import { useSeasonCalendar } from '../data/useSeasonCalendar'
import { fmtCountdown, fmtDateRange, fmtDuration, fmtGap, fmtWeekdayTime, shortGpName, teamColour } from '../lib/format'
import { useSeason } from '../season'
import './Calendar.css'

const r2 = (n: number | null | undefined) => (n ? `R${String(n).padStart(2, '0')}` : 'R—')
const upper = (s: string) => s.toUpperCase()

/** Race time without thousandths: 1:26:14.802 → 1:26:14. */
const raceTime = (s: number | null | undefined) => fmtDuration(s).replace(/\.\d+$/, '')

function Podium({ results, drivers }: { results: SessionResult[]; drivers: Map<number, Driver> }) {
  const byPos = (p: number) => results.find((r) => r.position === p)
  const order = [2, 1, 3].map(byPos).filter((r): r is SessionResult => !!r)
  return (
    <ol className="podium" aria-label="Podium">
      {order.map((r) => {
        const d = drivers.get(r.driver_number)
        const p = r.position!
        const value = p === 1 ? raceTime(Array.isArray(r.duration) ? r.duration[0] : r.duration) : fmtGap(Array.isArray(r.gap_to_leader) ? r.gap_to_leader[0] : r.gap_to_leader)
        return (
          <li key={r.driver_number} className={`podium__step is-p${p}`} value={p}>
            <span className="podium__who">
              <span className="podium__marks" aria-label={`P${p}`} style={{ '--team': teamColour(d?.team_colour) } as React.CSSProperties}>
                {Array.from({ length: p }, (_, i) => (
                  <i key={i} />
                ))}
              </span>
              <span aria-label={d?.full_name}>{d?.name_acronym ?? `#${r.driver_number}`}</span>
            </span>
            <span className="podium__value mono">{value}</span>
          </li>
        )
      })}
    </ol>
  )
}

function FinishedRound({ round, podium, drivers }: { round: Round; podium?: SessionResult[]; drivers: Map<number, Driver> }) {
  const m = round.meeting
  return (
    <Link to={`/race/${m.meeting_key}`} className="panel cal-card" aria-label={`Round ${round.round}, ${m.meeting_name}`}>
      <header className="panel__head">
        <span className="cal-card__title">
          <span className="mono cal-card__rnd">{r2(round.round)}</span>
          <h3 className="cal-card__name">{shortGpName(m.meeting_name)}</h3>
          {round.isSprint && <span className="tag">Sprint</span>}
        </span>
        <span className="panel__value">{upper(fmtDateRange(round.start, round.end))}</span>
      </header>
      {podium && podium.length > 0 ? <Podium results={podium} drivers={drivers} /> : <p className="empty">Result not published yet.</p>}
    </Link>
  )
}

function RoundRow({ round, now }: { round: Round; now: Date }) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  const cancelled = round.state === 'cancelled'
  return (
    <li>
      <Link to={`/race/${m.meeting_key}`} className={`cal-row is-${round.state}`}>
        <span className="cal-row__main">
          <span className="cal-row__name">
            <span className="mono cal-row__rnd">{round.round ? r2(round.round) : '—'}</span>
            {shortGpName(m.meeting_name)}
            {round.isSprint && !cancelled && <span className="tag">Sprint</span>}
          </span>
          <span className="cal-row__where">
            <Flag src={m.country_flag} country={m.country_name} />
            {fanName(m.circuit_key, m.circuit_short_name)}
          </span>
        </span>
        <span className="cal-row__side mono">
          <span>{upper(fmtDateRange(round.start, round.end))}</span>
          {cancelled ? (
            <span className="cal-row__void">CANCELLED</span>
          ) : (
            race && round.state === 'upcoming' && <span className="dim">{upper(fmtWeekdayTime(race.start))}</span>
          )}
          {round.state === 'next' && race && <span className="dim">{fmtCountdown(race.start, now)}</span>}
        </span>
      </Link>
    </li>
  )
}

function NextRound({ round, now }: { round: Round; now: Date }) {
  const m = round.meeting
  const race = round.sessions.find((s) => s.session.session_name === 'Race')
  const live = round.sessions.find((s) => s.state === 'live')
  const next = round.sessions.find((s) => s.state === 'next') ?? round.sessions[0]
  const count = next ? fmtCountdown(next.start, now) : ''
  return (
    <Link to={`/race/${m.meeting_key}`} className="panel panel--accent cal-card cal-next">
      <header className="panel__head">
        <h2 className="label">
          {live ? (
            <>
              <span className="live-dot" aria-hidden="true" /> Live · {r2(round.round)}
            </>
          ) : (
            `Next · ${r2(round.round)}`
          )}
        </h2>
        <span className="panel__value accent">
          {live ? upper(live.short) : next ? upper(`${next.session.session_name === 'Race' ? 'Race' : next.short} T-${count}`) : ''}
        </span>
      </header>
      <div className="cal-next__body">
        <span className="cal-next__main">
          <span className="cal-next__name">
            {shortGpName(m.meeting_name)}
            {round.isSprint && <span className="tag">Sprint</span>}
          </span>
          <span className="cal-row__where">
            <Flag src={m.country_flag} country={m.country_name} />
            {fanName(m.circuit_key, m.circuit_short_name)} · {m.location}
          </span>
        </span>
        <span className="cal-row__side mono">
          <span>{upper(fmtDateRange(round.start, round.end))}</span>
          {race && <span className="accent">RACE {upper(fmtWeekdayTime(race.start))}</span>}
        </span>
      </div>
    </Link>
  )
}

function SeasonProgress({ rounds, season }: { rounds: Round[]; season: number }) {
  const counted = rounds.filter((r) => r.state !== 'cancelled' && r.round)
  const done = counted.filter((r) => r.state === 'completed').length
  const next = counted.find((r) => r.state === 'next' || r.state === 'live')
  const total = counted.length
  const ahead = total - done - (next ? 1 : 0)
  return (
    <Panel title={`${season} season`} titleAs="h1" aside={<span className="accent">{`${done} / ${total}`}</span>}>
      <div className="progress">
        <div className="progress__bar" aria-hidden="true">
          {done > 0 && <i className="is-done" style={{ flexGrow: done }} />}
          {next && <i className="is-next" style={{ flexGrow: 1 }} />}
          {ahead > 0 && <i className="is-ahead" style={{ flexGrow: ahead }} />}
        </div>
        <div className="progress__labels mono">
          <span>{done ? `R01–${r2(done)}` : ''}</span>
          {next && <span className="accent">{r2(next.round)} {next.state === 'live' ? 'LIVE' : 'NEXT'}</span>}
          <span>{ahead > 0 ? `${r2(total - ahead + 1)}–${r2(total)}` : done === total ? 'COMPLETE' : ''}</span>
        </div>
      </div>
    </Panel>
  )
}

export function CalendarScreen() {
  const { season } = useSeason()
  const { calendar, podiums, drivers, status, now } = useSeasonCalendar(season)

  const rounds = calendar?.rounds ?? []
  const next = rounds.find((r) => r.state === 'next' || r.state === 'live')
  // Finished (and cancelled-in-the-past) rounds, newest first; then everything still to come.
  const past = rounds.filter((r) => r.state === 'completed' || (r.state === 'cancelled' && r.end < now)).reverse()
  const ahead = rounds.filter((r) => r.state === 'upcoming' || (r.state === 'cancelled' && r.end >= now))

  return (
    <section className="screen calendar">
      <QueryStatus state={status} what={`the ${season} calendar`} rows={6} />
      {calendar && rounds.length === 0 && <p className="panel empty">No races published for {season} yet.</p>}

      {calendar && rounds.length > 0 && (
        <>
          <SeasonProgress rounds={rounds} season={season} />
          {calendar.testing.length > 0 && (
            <Panel title="Pre-season testing">
              <ol className="cal-list">
                {calendar.testing.map((t) => (
                  <li key={t.meeting.meeting_key}>
                    <Link to={`/race/${t.meeting.meeting_key}`} className="cal-row is-testing">
                      <span className="cal-row__main">
                        <span className="cal-row__name">{t.meeting.meeting_name}</span>
                        <span className="cal-row__where">
                          <Flag src={t.meeting.country_flag} country={t.meeting.country_name} />
                          {t.meeting.location}
                        </span>
                      </span>
                      <span className="cal-row__side mono">{upper(fmtDateRange(t.start, t.end))}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </Panel>
          )}
          {next && <NextRound round={next} now={now} />}

          {past.length > 0 && <h2 className="visually-hidden">Finished rounds</h2>}
          {past.map((r) =>
            r.state === 'cancelled' ? (
              <ol key={r.meeting.meeting_key} className="panel cal-list">
                <RoundRow round={r} now={now} />
              </ol>
            ) : (
              <FinishedRound key={r.meeting.meeting_key} round={r} podium={podiums.get(r.meeting.meeting_key)} drivers={drivers} />
            ),
          )}

          {ahead.length > 0 && (
            <Panel title="Upcoming rounds" aside={`${r2(ahead[0].round)}–${r2(ahead.at(-1)!.round)}`}>
              <ol className="cal-list">
                {ahead.map((r) => (
                  <RoundRow key={r.meeting.meeting_key} round={r} now={now} />
                ))}
              </ol>
            </Panel>
          )}

        </>
      )}
    </section>
  )
}
