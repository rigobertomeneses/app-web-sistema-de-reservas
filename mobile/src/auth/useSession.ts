import { useAppDispatch, useAppSelector } from '../store/hooks'
import { endSession, startSession } from '../store/authThunks'

/** The signed-in customer and the session actions, read from Redux. */
export function useSession() {
  const auth = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()

  return {
    ...auth,
    ready: auth.status !== 'restoring',
    signedIn: auth.status === 'signedIn',
    timezone: auth.business?.timezone ?? 'UTC',
    login: (tenant: string, email: string, password: string) =>
      dispatch(startSession({ path: 'auth/login', tenant, body: { email, password } })),
    register: (tenant: string, name: string, email: string, password: string) =>
      dispatch(startSession({ path: 'auth/register', tenant, body: { name, email, password, password_confirmation: password } })),
    logout: () => dispatch(endSession()),
  }
}
