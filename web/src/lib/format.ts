// The panel's copy is English, so dates and money follow it instead of mixing in the browser's language.
const locale = 'en-US'

export function formatMoney(cents: number, currency = 'USD'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso))
}

/** Value for an <input type="datetime-local"> in the browser's timezone. */
export function toLocalInput(iso: string): string {
  const date = new Date(iso)
  const offset = date.getTimezoneOffset() * 60_000
  return new Date(date.getTime() - offset).toISOString().slice(0, 16)
}

/** Converts a datetime-local value to an ISO string with the browser's offset, so the API stores the right instant. */
export function fromLocalInput(value: string): string {
  return new Date(value).toISOString()
}
