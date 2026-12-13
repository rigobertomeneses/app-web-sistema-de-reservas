import { api, ApiError } from '../api/client'
import { session } from '../auth/session'

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}))

function reply(status: number, body: unknown) {
  globalThis.fetch = jest.fn(async () => new Response(JSON.stringify(body), { status })) as jest.Mock
  return globalThis.fetch as jest.Mock
}

describe('api client', () => {
  beforeEach(async () => {
    await session.set({ token: 'abc', tenant: 'lumen', user: null })
  })

  it('sends the token and the tenant header', async () => {
    const fetch = reply(200, { data: [] })
    await api('GET', 'services')
    expect(fetch.mock.calls[0][1].headers).toMatchObject({ 'X-Tenant': 'lumen', Authorization: 'Bearer abc' })
  })

  it('keeps the stable error code', async () => {
    reply(409, { message: 'Busy', code: 'slot_unavailable' })
    await expect(api('POST', 'bookings', {})).rejects.toMatchObject({ status: 409, code: 'slot_unavailable' })
  })

  it('ends the session when the token belongs to another business', async () => {
    reply(403, { message: 'No', code: 'tenant_mismatch' })
    await api('GET', 'auth/me').catch((e: unknown) => expect(e).toBeInstanceOf(ApiError))
    expect(session.get().token).toBeNull()
  })
})
