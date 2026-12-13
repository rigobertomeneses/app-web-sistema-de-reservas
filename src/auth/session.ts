import * as SecureStore from 'expo-secure-store'
import type { User } from '../api/types'

const KEY = 'bookings-app-session'

export interface Session {
  token: string | null
  tenant: string | null
  user: User | null
}

const empty: Session = { token: null, tenant: null, user: null }
let current: Session = empty
let ready = false
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((listener) => listener())
}

/**
 * The token lives in the platform keychain (expo-secure-store), never in AsyncStorage. Reads are synchronous from
 * memory; `hydrate` loads the stored value once at startup.
 */
export const session = {
  get: () => current,
  isReady: () => ready,
  async hydrate() {
    try {
      const raw = await SecureStore.getItemAsync(KEY)
      current = raw ? { ...empty, ...JSON.parse(raw) } : empty
    } catch {
      current = empty
    }
    ready = true
    emit()
  },
  async set(value: Session) {
    current = value
    emit()
    await SecureStore.setItemAsync(KEY, JSON.stringify(value))
  },
  async clear() {
    current = empty
    emit()
    await SecureStore.deleteItemAsync(KEY)
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}
