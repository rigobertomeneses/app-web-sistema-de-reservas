import { api, ApiError } from '../api/client'
import type { Tenant, User } from '../api/types'
import { tokenStorage } from '../auth/tokenStorage'
import { signedIn, signedOut } from './authSlice'
import { disablePush } from '../lib/push'
import type { AppDispatch, RootState } from './index'
import { lastBusinessChanged, preferencesRestored, pushTokenChanged } from './preferencesSlice'
import { loadPersisted } from './persistence'

/** Startup: preferences from AsyncStorage, token from the keychain. Both must be there to stay signed in. */
export const bootstrap = () => async (dispatch: AppDispatch) => {
  const [persisted, token] = await Promise.all([loadPersisted(), tokenStorage.load()])
  if (persisted.preferences) dispatch(preferencesRestored(persisted.preferences))
  const { tenant, user, business } = persisted.auth ?? {}
  if (token && tenant && user && business) {
    dispatch(signedIn({ tenant, user, business }))
  } else {
    // A profile without a token, or a token without its business, cannot be trusted: start clean.
    await tokenStorage.clear()
    dispatch(signedOut())
  }
}

type Start = { path: 'auth/login' | 'auth/register'; tenant: string; body: Record<string, string> }

export const startSession =
  ({ path, tenant, body }: Start) =>
  async (dispatch: AppDispatch) => {
    const slug = tenant.trim().toLowerCase()
    const result = await api<{ token: string; user: User; tenant: Tenant }>('POST', path, { ...body, device_name: 'mobile' }, slug)
    await tokenStorage.save(result.token)
    if (result.user.role !== 'customer') {
      // This app is the customers' side; the team works in the web panel. Revoke the token just issued.
      await api('POST', 'auth/logout', undefined, slug).catch(() => undefined)
      await tokenStorage.clear()
      throw new ApiError(403, 'team_uses_panel', 'The team uses the web panel.')
    }
    dispatch(lastBusinessChanged(slug))
    dispatch(signedIn({ tenant: slug, user: result.user, business: result.tenant }))
  }

export const endSession = () => async (dispatch: AppDispatch, getState: () => RootState) => {
  // This phone stops receiving the account's pushes before the token that proves who we are is revoked.
  const { pushToken } = getState().preferences
  if (pushToken) {
    await disablePush(pushToken).catch(() => undefined)
    dispatch(pushTokenChanged(null))
  }
  await api('POST', 'auth/logout').catch(() => undefined)
  await tokenStorage.clear()
  dispatch(signedOut())
}
