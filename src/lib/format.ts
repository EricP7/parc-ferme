// Formatting in the device's own locale and time zone. No date library.

const dayMonth = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' })
// Times on the 24-hour clock, as on a pit-wall timing screen.
const weekdayTime = new Intl.DateTimeFormat(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' })
const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const fullDate = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short' })

export const fmtWeekdayTime = (d: Date) => weekdayTime.format(d)
export const fmtWeekday = (d: Date) => weekday.format(d)
export const fmtTime = (d: Date) => time.format(d)
export const fmtDayMonth = (d: Date) => dayMonth.format(d)
export const fmtFullDate = (d: Date) => fullDate.format(d)

/** Locale-aware range: "13–15 Mar" / "Mar 13 – 15", across months too. */
export function fmtDateRange(start: Date, end: Date): string {
  return dayMonth.formatRange(start, end)
}

/** "in 3 d 4 h", "in 2 h 14 m", "in 9 m", "now". */
export function fmtCountdown(target: Date, now: Date): string {
  const mins = Math.max(0, Math.round((target.getTime() - now.getTime()) / 60000))
  if (mins <= 0) return 'now'
  const d = Math.floor(mins / 1440)
  const h = Math.floor((mins % 1440) / 60)
  const m = mins % 60
  if (d >= 1) return h ? `${d}d ${h}h` : `${d}d`
  if (h >= 1) return `${h}h ${m}m`
  return `${m}m`
}

/** Race time: 5595.607 → "1:33:15.607". Lap time: 92.064 → "1:32.064". */
export function fmtDuration(seconds: number | null | undefined): string {
  if (seconds == null) return '—'
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const ss = s.toFixed(3).padStart(6, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

/** Gap to leader: 5.515 → "+5.515", "+1 LAP" passes through. */
export function fmtGap(gap: number | string | null | undefined): string {
  if (gap == null) return '—'
  if (typeof gap === 'string') return gap.startsWith('+') ? gap : `+${gap}`
  if (gap >= 60) return `+${fmtDuration(gap)}`
  return `+${gap.toFixed(3)}`
}

export function fmtPoints(p: number | null | undefined): string {
  if (p == null) return ''
  return Number.isInteger(p) ? String(p) : p.toFixed(1)
}

/** OpenF1 team colours come without '#'. */
export function teamColour(hex: string | null | undefined): string {
  if (!hex) return 'var(--ink-3)'
  return hex.startsWith('#') ? hex : `#${hex}`
}

/** Three-letter team code for a table cell: "McLaren" → "MCL", "Red Bull Racing" → "RBR". */
const TEAM_CODES: Record<string, string> = {
  McLaren: 'MCL',
  Ferrari: 'FER',
  Mercedes: 'MER',
  'Red Bull Racing': 'RBR',
  'Racing Bulls': 'RCB',
  Williams: 'WIL',
  'Aston Martin': 'AMR',
  Alpine: 'ALP',
  'Haas F1 Team': 'HAA',
  Audi: 'AUD',
  'Kick Sauber': 'SAU',
  Cadillac: 'CAD',
}
export function teamCode(team: string | null | undefined): string {
  if (!team) return ''
  return TEAM_CODES[team] ?? team.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

/** "LEWIS" / "Hamilton" → "Hamilton". OpenF1 sends some surnames in capitals. */
export function surname(last: string | null | undefined): string {
  if (!last) return ''
  return last.charAt(0) + last.slice(1).toLowerCase()
}

/** "Abu Dhabi Grand Prix" → "Abu Dhabi GP". */
export function shortGpName(name: string): string {
  return name.replace(/\s*Grand Prix$/i, ' GP')
}
