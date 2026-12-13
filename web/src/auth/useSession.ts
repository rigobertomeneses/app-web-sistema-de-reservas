import { useSyncExternalStore } from 'react'
import { api, ApiError } from '../api/client'
import type { Tenant, User } from '../api/types'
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
    timezone: value.business?.timezone ?? 'UTC',
    isOwner: value.user?.role === 'owner',
    managesTenant: value.user?.role === 'owner' || value.user?.role === 'staff',
    async login(tenant: string, email: string, password: string) {
      const slug = tenant.trim().toLowerCase()
      const result = await api<{ token: string; user: User; tenant: Tenant }>(
        'POST',
        'auth/login',
        { email, password, device_name: 'panel' },
        slug,
      )
      if (result.user.role === 'customer') {
        // The panel is for the business team: revoke the token just issued, without ever opening a session (that
        // would send the login screen to Today before the message shows), and send customers to the app.
        await api('POST', 'auth/logout', undefined, slug, result.token).catch(() => undefined)
        throw new ApiError(403, 'customer_in_panel', 'Customers use the app.')
      }
      session.set({ token: result.token, tenant: slug, user: result.user, business: result.tenant })
    },
    async logout() {
      await api('POST', 'auth/logout').catch(() => undefined)
      session.clear()
    },
  }
}
