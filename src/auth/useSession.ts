import { useSyncExternalStore } from 'react'
import { api } from '../api/client'
import type { User } from '../api/types'
import { session } from './session'

export function useSession() {
  const value = useSyncExternalStore(session.subscribe, session.get)
  const ready = useSyncExternalStore(session.subscribe, session.isReady)

  async function start(path: 'auth/login' | 'auth/register', tenant: string, body: Record<string, string>) {
    const result = await api<{ token: string; user: User }>('POST', path, { ...body, device_name: 'mobile' }, tenant)
    await session.set({ token: result.token, tenant, user: result.user })
  }

  return {
    ...value,
    ready,
    login: (tenant: string, email: string, password: string) => start('auth/login', tenant, { email, password }),
    register: (tenant: string, name: string, email: string, password: string) =>
      start('auth/register', tenant, { name, email, password, password_confirmation: password }),
    async logout() {
      await api('POST', 'auth/logout').catch(() => undefined)
      await session.clear()
    },
  }
}
