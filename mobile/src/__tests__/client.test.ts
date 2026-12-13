import { api, ApiError, setAdapter } from '../api/client'
import { tokenStorage } from '../auth/tokenStorage'
import { store } from '../store'
import { signedIn } from '../store/authSlice'
import { localeChanged } from '../store/preferencesSlice'
import { business, customer, mockApi } from '../test/utils'

describe('api client (axios + interceptors)', () => {
  beforeEach(async () => {
    await tokenStorage.save('abc')
    store.dispatch(signedIn({ tenant: 'lumen', user: customer, business }))
    store.dispatch(localeChanged('es'))
  })
  afterEach(() => setAdapter())

  it('adds the token, the tenant header and the app language to every request', async () => {
    const calls = mockApi({ 'GET services': [200, { data: [] }] })
    await api('GET', 'services')
    store.dispatch(localeChanged('en'))
    await api('GET', 'services')

    expect(calls[0].headers.get('Authorization')).toBe('Bearer abc')
    expect(calls[0].headers.get('X-Tenant')).toBe('lumen')
    expect(calls[0].headers.get('Accept-Language')).toBe('es')
    expect(calls[1].headers.get('Accept-Language')).toBe('en')
  })

  it('lets sign-in choose the tenant before a session exists', async () => {
    const calls = mockApi({ 'POST auth/login': [200, { token: 't' }] })
    await api('POST', 'auth/login', {}, 'northwind')
    expect(calls[0].headers.get('X-Tenant')).toBe('northwind')
  })

  it('turns error answers into ApiError with the stable code and field errors', async () => {
    mockApi({ 'POST bookings': [422, { message: 'Invalid', code: 'validation_failed', errors: { starts_at: ['Elige una fecha futura.'] } }] })
    const error = await api('POST', 'bookings', {}).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('validation_failed')
    expect((error as ApiError).firstError('starts_at')).toBe('Elige una fecha futura.')
  })

  it('signs out and forgets the token on a 401 or a tenant mismatch', async () => {
    mockApi({ 'GET auth/me': [403, { message: 'No', code: 'tenant_mismatch' }] })
    await api('GET', 'auth/me').catch(() => undefined)
    expect(store.getState().auth.status).toBe('signedOut')
    expect(tokenStorage.get()).toBeNull()
  })

  it('never resolves a success without a JSON body to undefined', async () => {
    mockApi({ 'GET bookings': [200, ''] })
    await expect(api('GET', 'bookings')).rejects.toMatchObject({ code: 'invalid_response' })
  })
})
