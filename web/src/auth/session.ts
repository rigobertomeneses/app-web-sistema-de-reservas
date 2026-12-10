import type { User } from '../api/types'

const KEY = 'bookings-panel-session'

export interface Session {
  token: string | null
  tenant: string | null
  user: User | null
}

const empty: Session = { token: null, tenant: null, user: null }
const listeners = new Set<() => void>()

/** Session kept in localStorage so a reload keeps the user signed in; one source read by the client and the UI. */
export const session = {
  get(): Session {
    try {
      return { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return empty
    }
  },
  set(value: Session) {
    localStorage.setItem(KEY, JSON.stringify(value))
    listeners.forEach((listener) => listener())
  },
  clear() {
    localStorage.removeItem(KEY)
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}
