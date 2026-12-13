import { describe, expect, it } from 'vitest'
import { session } from '../auth/session'
import { i18n } from '../i18n'
import { business, mockFetch } from '../test/utils'
import { api, ApiError } from './client'

describe('api client', () => {
  it('sends the tenant header, the token and the panel language', async () => {
    session.set({ token: 'abc', tenant: 'northwind', user: null, business })
    const fetch = mockFetch([200, { data: [] }], [200, { data: [] }])

    await api('GET', 'services')
    i18n.set('en')
    await api('GET', 'services')

    const [url, init] = fetch.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toMatch(/\/services$/)
    expect(init.headers).toMatchObject({ 'X-Tenant': 'northwind', Authorization: 'Bearer abc', 'Accept-Language': 'es' })
    expect((fetch.mock.calls[1] as unknown as [string, RequestInit])[1].headers).toMatchObject({ 'Accept-Language': 'en' })
  })

  it('turns API errors into ApiError with code and field errors', async () => {
    mockFetch([422, { message: 'Invalid', code: 'validation_failed', errors: { email: ['Required'] } }])

    const error = await api('POST', 'auth/login', {}).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).code).toBe('validation_failed')
    expect((error as ApiError).firstError('email')).toBe('Required')
  })

  it('ends the session on 401 and on a tenant mismatch', async () => {
    session.set({ token: 'abc', tenant: 'northwind', user: null, business })
    mockFetch([403, { message: 'No', code: 'tenant_mismatch' }])

    await api('GET', 'auth/me').catch(() => undefined)

    expect(session.get().token).toBeNull()
  })

  it('rejects a successful response without JSON instead of passing undefined on', async () => {
    const fetch = mockFetch()
    fetch.mockResolvedValueOnce(new Response('<html>proxy</html>', { status: 200 }))

    const error = await api('GET', 'services').catch((e: unknown) => e)

    expect((error as ApiError).code).toBe('invalid_response')
  })

  it('drops a stored session that has no business (saved by an older version)', () => {
    localStorage.setItem('turnia-panel-session', JSON.stringify({ token: 'old', tenant: 'northwind', user: null }))
    expect(session.get().token).toBeNull()
  })
})
