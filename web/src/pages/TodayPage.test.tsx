import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { mockApi, page, renderRoute, signIn } from '../test/utils'
import { TodayPage } from './TodayPage'

const dashboard = {
  data: {
    date: '2030-03-04',
    timezone: 'America/Bogota',
    bookings_today: 7,
    bookings_same_day_last_week: 5,
    pending_to_confirm: 3,
    revenue_week_cents: 124000,
    revenue_previous_week_cents: 110000,
    late_cancellations_month: 1,
  },
}
const pending = {
  id: 42,
  status: 'pending',
  starts_at: '2030-03-04T15:00:00Z',
  ends_at: '2030-03-04T16:00:00Z',
  price_cents: 3500,
  notes: null,
  cancelled_at: null,
  cancelled_late: false,
  service: { id: 1, name: 'Corte y barba', description: null, duration_minutes: 60, price_cents: 3500, active: true },
  staff_member: { id: 2, name: 'Jordan Lee', active: true },
  customer: { id: 7, name: 'Casey Morgan', email: 'customer@example.com', role: 'customer' },
}
const counts = { all: 1, pending: 1, confirmed: 0, cancelled: 0 }

describe('TodayPage', () => {
  it('shows the indicators, the agenda and confirms a pending booking', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2030-03-04T13:00:00Z') })
    signIn('staff')
    const fetch = mockApi({
      'GET dashboard': [200, dashboard],
      'GET bookings': [200, { ...page([pending]), counts }],
      'GET staff-members': [200, page([{ id: 2, name: 'Jordan Lee', active: true }])],
      'POST bookings/42/confirm': [200, { data: { ...pending, status: 'confirmed' } }],
    })
    renderRoute('/today', [{ path: '/today', element: <TodayPage /> }])

    expect(await screen.findByRole('heading', { name: 'Hoy, lunes, 4 de marzo' })).toBeInTheDocument()
    expect(await screen.findByText('+2 vs. el lunes pasado')).toBeInTheDocument()
    expect(screen.getByText(/^\$1[,.]?240$/)).toBeInTheDocument()
    expect(screen.getByText('+13 % vs. semana anterior')).toBeInTheDocument()
    // The agenda places the 10:00 booking (15:00 UTC) under its staff member.
    expect(await screen.findByRole('link', { name: 'Abrir reserva #42' })).toHaveTextContent('10:00 · Corte y barba')

    await userEvent.setup().click(screen.getByRole('button', { name: 'Confirmar #42' }))

    expect(fetch.mock.calls.some(([url, init]) => String(url).endsWith('bookings/42/confirm') && init?.method === 'POST')).toBe(true)
  })
})
