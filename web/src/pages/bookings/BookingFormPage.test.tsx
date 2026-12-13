import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { mockApi, page, renderRoute, signIn } from '../../test/utils'
import { BookingFormPage } from './BookingFormPage'

const services = page([{ id: 1, name: 'Corte y barba', description: null, duration_minutes: 60, price_cents: 3500, active: true }])
const staff = page([{ id: 2, name: 'Jordan Lee', active: true }])
const customers = page([{ id: 7, name: 'Casey Morgan', email: 'customer@example.com', role: 'customer' }])
// Jordan is busy 10:00–11:00 in Bogota (15:00–16:00 UTC) on 2030-03-04.
const availability = {
  data: { date: '2030-03-04', timezone: 'America/Bogota', staff: [{ staff_member_id: 2, name: 'Jordan Lee', busy: [{ starts_at: '2030-03-04T15:00:00Z', ends_at: '2030-03-04T16:00:00Z' }] }] },
}

async function fillForm() {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Cliente'), 'Cas')
  await user.click(await screen.findByRole('option', { name: /Casey Morgan/ }))
  await user.selectOptions(screen.getByLabelText('Servicio'), '1')
  await user.selectOptions(screen.getByLabelText('Profesional'), '2')
  const date = screen.getByLabelText('Fecha')
  await user.clear(date)
  await user.type(date, '2030-03-04')
  return user
}

describe('BookingFormPage', () => {
  it('strikes busy slots, including those a long service would run into', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2030-03-01T12:00:00Z') })
    signIn()
    mockApi({ 'GET services': [200, services], 'GET staff-members': [200, staff], 'GET customers': [200, customers], 'GET availability': [200, availability] })
    renderRoute('/bookings/new', [{ path: '/bookings/new', element: <BookingFormPage /> }])

    await fillForm()

    const slots = within(screen.getByRole('group', { name: 'Horario' }))
    expect(await slots.findByRole('button', { name: '10:00, ocupado' })).toBeDisabled()
    // A 60-minute service at 09:30 would end at 10:30, inside the busy hour.
    expect(slots.getByRole('button', { name: '09:30, ocupado' })).toBeDisabled()
    expect(slots.getByRole('button', { name: '11:00' })).toBeEnabled()
  })

  it('sends the time as a UTC instant of the business and shows the 409 inline', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2030-03-01T12:00:00Z') })
    signIn()
    let sent: Record<string, unknown> = {}
    mockApi({
      'GET services': [200, services],
      'GET staff-members': [200, staff],
      'GET customers': [200, customers],
      'GET availability': [200, availability],
      'POST bookings': (body) => {
        sent = body as Record<string, unknown>
        return [409, { message: 'Busy', code: 'slot_unavailable' }]
      },
    })
    renderRoute('/bookings/new', [{ path: '/bookings/new', element: <BookingFormPage /> }])

    const user = await fillForm()
    await user.click(await screen.findByRole('button', { name: '14:00' }))
    await user.click(screen.getByRole('button', { name: 'Guardar reserva' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya está ocupado. Jordan Lee tiene otra reserva')
    expect(sent).toMatchObject({ service_id: 1, staff_member_id: 2, customer_id: 7, starts_at: '2030-03-04T19:00:00.000Z' })
  })
})
