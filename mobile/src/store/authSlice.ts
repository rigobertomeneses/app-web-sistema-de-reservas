import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Tenant, User } from '../api/types'

export type AuthStatus = 'restoring' | 'signedOut' | 'signedIn'

export interface AuthState {
  status: AuthStatus
  /** Slug sent as X-Tenant. */
  tenant: string | null
  user: User | null
  /** Name, timezone and cancellation rule of the business, from the login response. */
  business: Tenant | null
}

export interface SignedInPayload {
  tenant: string
  user: User
  business: Tenant
}

const initialState: AuthState = { status: 'restoring', tenant: null, user: null, business: null }

/** Who is signed in. The token is not here: it stays in the keychain (see auth/tokenStorage). */
export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    signedIn: (_state, action: PayloadAction<SignedInPayload>): AuthState => ({ status: 'signedIn', ...action.payload }),
    signedOut: (): AuthState => ({ ...initialState, status: 'signedOut' }),
  },
})

export const { signedIn, signedOut } = authSlice.actions
