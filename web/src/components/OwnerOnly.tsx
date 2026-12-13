import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useSession } from '../auth/useSession'

/** Hides owner screens from staff. The API enforces the same rule (403): this only avoids a dead end. */
export function OwnerOnly({ children }: { children: ReactNode }) {
  const { isOwner } = useSession()
  return isOwner ? children : <Navigate to="/today" replace />
}
