import { useSyncExternalStore } from 'react'
import { api } from '../api/client'
import type { User } from '../api/types'
import { session } from './session'

let cached = session.get()
let cachedRaw = JSON.stringify(cached)

function snapshot() {
  const current = session.get()
  const raw = JSON.stringify(current)
  if (raw !== cachedRaw) {
    cached = current
    cachedRaw = raw
  }
  return cached
}

export function useSession() {
  const value = useSyncExternalStore(session.subscribe, snapshot)

  return {
    ...value,
    isOwner: value.user?.role === 'owner',
    managesTenant: value.user?.role === 'owner' || value.user?.role === 'staff',
    async login(tenant: string, email: string, password: string) {
      const result = await api<{ token: string; user: User }>(
        'POST',
        'auth/login',
        { email, password, device_name: 'panel' },
        tenant,
      )
      session.set({ token: result.token, tenant, user: result.user })
    },
    async logout() {
      await api('POST', 'auth/logout').catch(() => undefined)
      session.clear()
    },
  }
}
