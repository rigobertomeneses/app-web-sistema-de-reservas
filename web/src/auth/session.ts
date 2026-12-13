import type { Tenant, User } from '../api/types'

const KEY = 'turnia-panel-session'

export interface Session {
  token: string | null
  tenant: string | null
  user: User | null
  /** Name, timezone and cancellation rule of the business, from the login response. */
  business: Tenant | null
}

const empty: Session = { token: null, tenant: null, user: null, business: null }
const listeners = new Set<() => void>()

function read(): Session {
  try {
    const stored = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') } as Session
    // A session saved before the business was stored cannot show times in its timezone: sign in again.
    return stored.token && !stored.business ? empty : stored
  } catch {
    return empty
  }
}

/** Session kept in localStorage so a reload keeps the user signed in; one source read by the client and the UI. */
export const session = {
  get: read,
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
    return () => {
      listeners.delete(listener)
    }
  },
}
