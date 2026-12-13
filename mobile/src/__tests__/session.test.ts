import AsyncStorage from '@react-native-async-storage/async-storage'
import { setAdapter } from '../api/client'
import { tokenStorage } from '../auth/tokenStorage'
import { makeStore } from '../store'
import { bootstrap, endSession, startSession } from '../store/authThunks'
import { localeChanged, pushTokenChanged } from '../store/preferencesSlice'
import { business, customer, mockApi } from '../test/utils'

const KEY = 'turnia/state/v1'
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('session in Redux, AsyncStorage and the keychain', () => {
  beforeEach(async () => {
    await AsyncStorage.clear()
    await tokenStorage.clear()
  })
  afterEach(() => setAdapter())

  it('signs in: token to the keychain, profile and preferences to AsyncStorage, never the token there', async () => {
    mockApi({ 'POST auth/login': [200, { token: 'secret-token', user: customer, tenant: business }] })
    const store = makeStore()

    await store.dispatch(startSession({ path: 'auth/login', tenant: ' Lumen ', body: { email: 'customer@example.com', password: 'pw' } }))
    await flush()

    expect(store.getState().auth).toMatchObject({ status: 'signedIn', tenant: 'lumen', business: { timezone: 'America/Mexico_City' } })
    expect(tokenStorage.get()).toBe('secret-token')
    const saved = (await AsyncStorage.getItem(KEY)) ?? ''
    expect(JSON.parse(saved)).toMatchObject({ auth: { tenant: 'lumen' }, preferences: { lastBusiness: 'lumen' } })
    expect(saved).not.toContain('secret-token')
  })

  it('rejects the team (owner and staff use the web panel) and revokes the token', async () => {
    const calls = mockApi({
      'POST auth/login': [200, { token: 't', user: { ...customer, role: 'staff' }, tenant: business }],
      'POST auth/logout': [204, null],
    })
    const store = makeStore()

    await expect(
      store.dispatch(startSession({ path: 'auth/login', tenant: 'lumen', body: { email: 'staff@example.com', password: 'pw' } })),
    ).rejects.toMatchObject({ code: 'team_uses_panel' })

    expect(store.getState().auth.status).not.toBe('signedIn')
    expect(tokenStorage.get()).toBeNull()
    expect(calls.map((c) => c.url)).toEqual(['auth/login', 'auth/logout'])
  })

  it('restores the session only when both the token and the saved profile are there', async () => {
    await AsyncStorage.setItem(KEY, JSON.stringify({ auth: { tenant: 'lumen', user: customer, business }, preferences: { locale: 'en', lastBusiness: 'lumen' } }))
    const withoutToken = makeStore()
    await withoutToken.dispatch(bootstrap())
    expect(withoutToken.getState().auth.status).toBe('signedOut')
    // Preferences come back even when the session does not.
    expect(withoutToken.getState().preferences.locale).toBe('en')

    await AsyncStorage.setItem(KEY, JSON.stringify({ auth: { tenant: 'lumen', user: customer, business }, preferences: { locale: 'es', lastBusiness: 'lumen' } }))
    await tokenStorage.save('abc')
    const withToken = makeStore()
    await withToken.dispatch(bootstrap())
    expect(withToken.getState().auth).toMatchObject({ status: 'signedIn', tenant: 'lumen' })
  })

  it('signing out clears the token and the profile but keeps preferences', async () => {
    mockApi({ 'POST auth/login': [200, { token: 't', user: customer, tenant: business }], 'POST auth/logout': [204, null] })
    const store = makeStore()
    await store.dispatch(startSession({ path: 'auth/login', tenant: 'lumen', body: {} }))
    store.dispatch(localeChanged('en'))

    await store.dispatch(endSession())
    await flush()

    expect(tokenStorage.get()).toBeNull()
    const saved = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}')
    expect(saved.auth).toEqual({ tenant: null, user: null, business: null })
    expect(saved.preferences).toEqual({ locale: 'en', lastBusiness: 'lumen', theme: 'system', pushToken: null })
  })

  it('signing out unregisters this phone from push before revoking the session', async () => {
    const calls = mockApi({
      'POST auth/login': [200, { token: 't', user: customer, tenant: business }],
      'DELETE push-tokens': [204, null],
      'POST auth/logout': [204, null],
    })
    const store = makeStore()
    await store.dispatch(startSession({ path: 'auth/login', tenant: 'lumen', body: {} }))
    store.dispatch(pushTokenChanged('ExponentPushToken[device-1]'))

    await store.dispatch(endSession())

    const order = calls.map((call) => `${call.method?.toUpperCase()} ${call.url}`)
    expect(order.slice(-2)).toEqual(['DELETE push-tokens', 'POST auth/logout'])
    expect(JSON.parse(String(calls.at(-2)?.data))).toEqual({ token: 'ExponentPushToken[device-1]' })
    expect(store.getState().preferences.pushToken).toBeNull()
  })
})
