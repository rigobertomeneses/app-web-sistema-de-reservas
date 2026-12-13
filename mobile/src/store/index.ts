import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { bindStore } from '../api/client'
import { tokenStorage } from '../auth/tokenStorage'
import { authSlice, signedIn, signedOut } from './authSlice'
import { syncCalendarLocale } from '../lib/calendarLocale'
import { lastBusinessChanged, localeChanged, preferencesRestored, preferencesSlice, pushTokenChanged, themeChanged } from './preferencesSlice'
import { savePersisted } from './persistence'

/** Writes preferences and the signed-in profile to AsyncStorage whenever they change. */
const persist = createListenerMiddleware()

export function makeStore() {
  const store = configureStore({
    reducer: { auth: authSlice.reducer, preferences: preferencesSlice.reducer },
    middleware: (getDefault) => getDefault().prepend(persist.middleware),
  })
  return store
}

persist.startListening({
  matcher: isAnyOf(signedIn, signedOut, localeChanged, lastBusinessChanged, themeChanged, pushTokenChanged),
  effect: async (_action, api) => {
    const { auth, preferences } = api.getState() as RootState
    await savePersisted({ preferences, auth: { tenant: auth.tenant, user: auth.user, business: auth.business } })
  },
})

persist.startListening({
  matcher: isAnyOf(localeChanged, preferencesRestored),
  effect: (_action, api) => syncCalendarLocale((api.getState() as RootState).preferences.locale),
})

export const store = makeStore()
export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']

// The HTTP client reads the tenant and language from the store and signs out on a 401, without importing it.
bindStore({
  getTenant: () => store.getState().auth.tenant,
  getLocale: () => store.getState().preferences.locale,
  onUnauthorized: () => {
    void tokenStorage.clear()
    store.dispatch(signedOut())
  },
})
