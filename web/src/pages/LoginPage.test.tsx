import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { session } from '../auth/session'
import { mockFetch, renderRoute } from '../test/utils'
import { LoginPage } from './LoginPage'

const routes = [
  { path: '/login', element: <LoginPage /> },
  { path: '/bookings', element: <p>bookings page</p> },
]

async function fill() {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Business'), 'northwind')
  await user.type(screen.getByLabelText('Email'), 'owner@example.com')
  await user.type(screen.getByLabelText('Password'), 'password')
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('LoginPage', () => {
  it('stores the session and goes to bookings', async () => {
    mockFetch([200, { token: 't1', user: { id: 1, name: 'Owner', email: 'owner@example.com', role: 'owner' } }])
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByText('bookings page')).toBeInTheDocument()
    expect(session.get()).toMatchObject({ token: 't1', tenant: 'northwind' })
  })

  it('shows the field error from the API', async () => {
    mockFetch([422, { message: 'Invalid', code: 'validation_failed', errors: { email: ['These credentials do not match our records.'] } }])
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByText('These credentials do not match our records.')).toBeInTheDocument()
    expect(session.get().token).toBeNull()
  })

  it('explains an unknown business', async () => {
    mockFetch([404, { message: 'Unknown tenant.', code: 'tenant_not_found' }])
    renderRoute('/login', routes)

    await fill()

    expect(await screen.findByRole('alert')).toHaveTextContent('There is no business with that identifier.')
  })
})
