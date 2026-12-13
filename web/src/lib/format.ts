import { intlLocale, type Locale } from '../i18n'

/**
 * The panel shows and picks times in the BUSINESS's timezone, not the browser's: a manager travelling still sees
 * "10:00 at the shop". Instants travel to and from the API as ISO strings in UTC.
 */

export function formatMoney(cents: number, locale: Locale, currency = 'USD'): string {
  return new Intl.NumberFormat(intlLocale[locale], {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

function parts(date: Date, timeZone: string, locale = 'en-US', options: Intl.DateTimeFormatOptions = {}) {
  const map: Record<string, string> = {}
  for (const part of new Intl.DateTimeFormat(locale, { timeZone, ...options }).formatToParts(date)) {
    map[part.type] = part.value
  }
  return map
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
const clean = (text: string) => text.replace(/\.$/, '')

/** "14:00" in the business. */
export function formatTime(iso: string, timeZone: string): string {
  const p = parts(new Date(iso), timeZone, 'en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return `${p.hour}:${p.minute}`
}

/** "Lun 14 dic" / "Mon 14 Dec". */
export function formatDay(iso: string, timeZone: string, locale: Locale): string {
  const p = parts(new Date(iso), timeZone, intlLocale[locale], { weekday: 'short', day: 'numeric', month: 'short' })
  return `${capitalize(clean(p.weekday))} ${p.day} ${clean(p.month)}`
}

/** "Lun 14 dic · 10:00". */
export function formatDayTime(iso: string, timeZone: string, locale: Locale): string {
  return `${formatDay(iso, timeZone, locale)} · ${formatTime(iso, timeZone)}`
}

/** A business day ("2026-12-14") in words: "lunes 14 de diciembre" / "Monday, December 14". */
export function formatLongDate(date: string, locale: Locale, withYear = false): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
  }).format(new Date(`${date}T12:00:00Z`))
}

/** "lunes" / "Monday" for a business day. */
export function weekdayName(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], { timeZone: 'UTC', weekday: 'long' }).format(
    new Date(`${date}T12:00:00Z`),
  )
}

/** Minutes the zone is ahead of UTC at that instant (negative west of Greenwich). */
export function offsetMinutes(at: Date, timeZone: string): number {
  const p = parts(at, timeZone, 'en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second)
  return Math.round((asUtc - Math.floor(at.getTime() / 1000) * 1000) / 60_000)
}

/** "2026-12-14" + "14:00" in the business → ISO instant in UTC. */
export function zonedInstant(date: string, time: string, timeZone: string): string {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const wall = Date.UTC(y, m - 1, d, hh, mm)
  let instant = wall - offsetMinutes(new Date(wall), timeZone) * 60_000
  // Second pass: the first guess can sit on the other side of a daylight-saving change.
  instant = wall - offsetMinutes(new Date(instant), timeZone) * 60_000
  return new Date(instant).toISOString()
}

/** The business day of an instant, "YYYY-MM-DD". */
export function businessDate(iso: string | Date, timeZone: string): string {
  const p = parts(new Date(iso), timeZone, 'en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
  return `${p.year}-${p.month}-${p.day}`
}

export const businessToday = (timeZone: string, now = new Date()) => businessDate(now, timeZone)

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** Minutes since midnight in the business, for placing a booking on the day grid. */
export function minutesOfDay(iso: string, timeZone: string): number {
  const [h, m] = formatTime(iso, timeZone).split(':').map(Number)
  return h * 60 + m
}

/** Half-hour slots between opening and closing, as "HH:MM". */
export function slots(open = 9, close = 18, step = 30): string[] {
  const result: string[] = []
  for (let minutes = open * 60; minutes < close * 60; minutes += step) {
    result.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`)
  }
  return result
}

/** True when [start, start + minutes) intersects any busy interval: same rule as the API's overlap check. */
export function overlapsAny(startIso: string, minutes: number, busy: { starts_at: string; ends_at: string }[]): boolean {
  const start = Date.parse(startIso)
  const end = start + minutes * 60_000
  return busy.some((b) => Date.parse(b.starts_at) < end && Date.parse(b.ends_at) > start)
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('')
}

/** "Casey Morgan" → "Casey M.", for dense lists. */
export function shortName(name: string): string {
  const [first, last] = name.split(/\s+/)
  return last ? `${first} ${last[0]}.` : first
}

/** Signed change between two numbers: "+2", "−1", "0". */
export function signed(value: number): string {
  if (value > 0) return `+${value}`
  if (value < 0) return `−${Math.abs(value)}`
  return '0'
}
