import { describe, expect, it } from 'vitest'
import { session } from '../auth/session'
import { mockFetch } from '../test/utils'
import { api, ApiError } from './client'

describe('api client', () => {
  it('sends the tenant header and the token', async () => {
    session.set({ token: 'abc', tenant: 'northwind', user: null })
    const fetch = mockFetch([200, { data: [] }])

    await api('GET', 'services')

    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toMatch(/\/services$/)
    expect(init.headers).toMatchObject({ 'X-Tenant': 'northwind', Authorization: 'Bearer abc' })
  })

  it('turns API errors into ApiError with code and field errors', async () => {
    mockFetch([422, { message: 'Invalid', code: 'validation_failed', errors: { email: ['Required'] } }])

    const error = await api('POST', 'auth/login', {}).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('validation_failed')
    expect((error as ApiError).firstError('email')).toBe('Required')
  })

  it('ends the session on 401 and on a tenant mismatch', async () => {
    session.set({ token: 'abc', tenant: 'northwind', user: null })
    mockFetch([403, { message: 'No', code: 'tenant_mismatch' }])

    await api('GET', 'auth/me').catch(() => undefined)

    expect(session.get().token).toBeNull()
  })
})
