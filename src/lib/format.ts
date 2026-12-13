// The app's copy is English, so dates and money follow it instead of mixing in the device language.
const locale = 'en-US'

export function formatMoney(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}

export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(date)
}

/** The next `count` days, starting tomorrow, at local midnight. */
export function nextDays(count: number, from = new Date()): Date[] {
  return Array.from({ length: count }, (_, i) => {
    const day = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i + 1)
    return day
  })
}

/** Half-hour slots between opening and closing (local time), as "HH:MM". */
export function slots(open = 9, close = 18): string[] {
  const result: string[] = []
  for (let minutes = open * 60; minutes < close * 60; minutes += 30) {
    result.push(`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`)
  }
  return result
}

/** Local day + "HH:MM" to an ISO instant, so the API stores what the customer picked in their timezone. */
export function toInstant(day: Date, time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes).toISOString()
}
