import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Role } from '../api/types'
import { useAppSelector } from '../store/hooks'

/** What a profile may do in the app. The API enforces the same rules with policies; this only shapes the UI. */
export type Permission =
  | 'services.browse'
  | 'bookings.create'
  | 'bookings.viewOwn'
  | 'bookings.cancelOwn'
  | 'notices.view'
  | 'profile.view'

export const permissionsByRole: Record<Role, readonly Permission[]> = {
  customer: ['services.browse', 'bookings.create', 'bookings.viewOwn', 'bookings.cancelOwn', 'notices.view', 'profile.view'],
  // The team works in the web panel: sign-in rejects these roles, so they get nothing here.
  staff: [],
  owner: [],
}

interface Permissions {
  role: Role | null
  can: (permission: Permission) => boolean
}

const PermissionsContext = createContext<Permissions>({ role: null, can: () => false })

/** Derives the signed-in profile's permissions once and shares them with every screen and the tab menu. */
export function PermissionsProvider({ children }: { children: ReactNode }) {
  const role = useAppSelector((state) => state.auth.user?.role ?? null)
  const value = useMemo<Permissions>(() => {
    const granted = new Set(role ? permissionsByRole[role] : [])
    return { role, can: (permission) => granted.has(permission) }
  }, [role])
  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>
}

export const usePermissions = () => useContext(PermissionsContext)
