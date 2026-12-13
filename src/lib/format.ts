import { intlLocale, type Locale } from '../i18n'

/**
 * Dates are shown and picked in the BUSINESS's timezone, not the phone's: a customer travelling still books
 * "10:00 at the spa". Instants travel to and from the API as ISO strings in UTC.
 */

const symbols: Record<string, string> = { USD: '$', EUR: '€' }

/**
 * "$60" or "$62.50". The symbol is added here because Hermes on Android ignores currencyDisplay and would print
 * "USD 60" in Spanish locales.
 */
export function formatMoney(cents: number, locale: Locale, currency = 'USD'): string {
  const amount = new Intl.NumberFormat(intlLocale[locale], {
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cents / 100)
  return `${symbols[currency] ?? `${currency} `}${amount}`
}

function parts(date: Date, timeZone: string, locale = 'en-US', options: Intl.DateTimeFormatOptions = {}) {
  const map: Record<string, string> = {}
  for (const part of new Intl.DateTimeFormat(locale, { timeZone, ...options }).formatToParts(date)) {
    map[part.type] = part.value
  }
  return map
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1).replace(/\.$/, '')

/** "14:00" in the business. */
export function formatTime(iso: string, timeZone: string): string {
  const p = parts(new Date(iso), timeZone, 'en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  return `${p.hour}:${p.minute}`
}

/** "Lun 14 dic" / "Mon 14 Dec". */
export function formatDay(iso: string, timeZone: string, locale: Locale): string {
  const p = parts(new Date(iso), timeZone, intlLocale[locale], { weekday: 'short', day: 'numeric', month: 'short' })
  return `${capitalize(p.weekday)} ${p.day} ${p.month.replace(/\.$/, '')}`
}

/** Pieces for the date block of a booking card: "DIC", "14", "Lun". */
export function dayBlock(iso: string, timeZone: string, locale: Locale) {
  const p = parts(new Date(iso), timeZone, intlLocale[locale], { weekday: 'short', day: 'numeric', month: 'short' })
  return { month: p.month.replace(/\.$/, '').toUpperCase(), day: p.day, weekday: capitalize(p.weekday) }
}

/** "diciembre de 2026" → "Diciembre 2026". */
export function formatMonth(date: string, timeZone: string, locale: Locale): string {
  const p = parts(new Date(`${date}T12:00:00Z`), timeZone, intlLocale[locale], { month: 'long', year: 'numeric' })
  return `${capitalize(p.month)} ${p.year}`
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

/** Today in the business as "YYYY-MM-DD". */
export function businessToday(timeZone: string, now = new Date()): string {
  const p = parts(now, timeZone, 'en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
  return `${p.year}-${p.month}-${p.day}`
}

/** The next `count` days after today in the business, as "YYYY-MM-DD". */
export function nextDays(count: number, timeZone: string, now = new Date()): string[] {
  const [y, m, d] = businessToday(timeZone, now).split('-').map(Number)
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(y, m - 1, d + i + 1)).toISOString().slice(0, 10))
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/** A business day ("2026-12-17") as "jueves 17" / "Thursday 17". */
export function formatLongDay(date: string, locale: Locale): string {
  const p = parts(new Date(`${date}T12:00:00Z`), 'UTC', intlLocale[locale], { weekday: 'long', day: 'numeric' })
  return `${p.weekday} ${p.day}`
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

/** An icon that fits the service, from words in its name (Spanish or English). */
export function serviceIcon(name: string): 'scissors' | 'user' | 'wind' | 'smile' | 'droplet' | 'star' {
  const n = name.toLowerCase()
  if (/barba|beard/.test(n)) return 'user'
  if (/corte|cut/.test(n)) return 'scissors'
  if (/masaje|massage/.test(n)) return 'wind'
  if (/facial/.test(n)) return 'smile'
  if (/piedra|stone/.test(n)) return 'droplet'
  return 'star'
}
