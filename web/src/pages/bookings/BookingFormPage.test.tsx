import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { session } from '../../auth/session'
import { mockFetch, renderRoute } from '../../test/utils'
import { BookingFormPage } from './BookingFormPage'

const services = { data: [{ id: 1, name: 'Haircut', description: null, duration_minutes: 30, price_cents: 2500, active: true }], meta: {} }
const staff = { data: [{ id: 2, name: 'Sam', active: true }], meta: {} }

describe('BookingFormPage', () => {
  it('shows the overlap conflict returned by the API and stays on the form', async () => {
    session.set({ token: 't', tenant: 'northwind', user: { id: 1, name: 'O', email: 'o@example.com', role: 'owner' } })
    const fetch = mockFetch(
      [200, services],
      [200, staff],
      [409, { message: 'Busy', code: 'slot_unavailable' }],
    )
    renderRoute('/bookings/new', [{ path: '/bookings/new', element: <BookingFormPage /> }])
    const user = userEvent.setup()

    await user.selectOptions(await screen.findByLabelText('Service'), '1')
    await user.selectOptions(screen.getByLabelText('Staff'), '2')
    await user.type(screen.getByLabelText('Starts at'), '2030-01-15T10:00')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('already booked')
    const body = JSON.parse((fetch.mock.calls[2] as unknown as [string, RequestInit])[1].body as string)
    expect(body).toMatchObject({ service_id: 1, staff_member_id: 2 })
  })
})
