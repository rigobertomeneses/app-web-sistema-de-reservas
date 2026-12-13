import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { session } from '../auth/session'
import { business, mockApi, mockFetch, renderRoute } from '../test/utils'
import { LoginPage } from './LoginPage'

const routes = [
  { path: '/login', element: <LoginPage /> },
  { path: '/today', element: <p>today page</p> },
]

async function fill(tenant = 'Northwind ') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Negocio'), tenant)
  await user.type(screen.getByLabelText('Correo'), 'owner@example.com')
  await user.type(screen.getByLabelText('Contraseña'), 'password')
  await user.click(screen.getByRole('button', { name: 'Ingresar' }))
  return user
}

const owner = { id: 1, name: 'Nora Owens', email: 'owner@example.com', role: 'owner' }

describe('LoginPage', () => {
  it('stores the session with its business and goes to Today', async () => {
    const fetch = mockFetch([200, { token: 't1', user: owner, tenant: business }])
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByText('today page')).toBeInTheDocument()
    expect(session.get()).toMatchObject({ token: 't1', tenant: 'northwind', business: { timezone: 'America/Bogota' } })
    // The slug is trimmed and lowercased before it becomes the tenant header.
    expect((fetch.mock.calls[0] as unknown as [string, RequestInit])[1].headers).toMatchObject({ 'X-Tenant': 'northwind' })
  })

  it('shows the field error from the API', async () => {
    mockFetch([422, { message: 'Invalid', code: 'validation_failed', errors: { email: ['Estas credenciales no coinciden.'] } }])
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByText('Estas credenciales no coinciden.')).toBeInTheDocument()
    expect(session.get().token).toBeNull()
  })

  it('explains an unknown business', async () => {
    mockFetch([404, { message: 'Unknown tenant.', code: 'tenant_not_found' }])
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByRole('alert')).toHaveTextContent('No existe un negocio con ese identificador.')
  })

  it('sends customers to the app and revokes the token it just got', async () => {
    const fetch = mockApi({
      'POST auth/login': [200, { token: 't1', user: { ...owner, role: 'customer' }, tenant: business }],
      'POST auth/logout': [204, null],
    })
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByRole('alert')).toHaveTextContent('Los clientes reservan desde la app')
    expect(session.get().token).toBeNull()
    expect(fetch.mock.calls.map((call) => String(call[0]))).toEqual([expect.stringMatching(/auth\/login$/), expect.stringMatching(/auth\/logout$/)])
  })

  it('switches the whole screen to English', async () => {
    renderRoute('/login', routes)

    await userEvent.setup().click(screen.getByRole('button', { name: 'en' }))

    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Business')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })
})
