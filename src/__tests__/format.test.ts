import { nextDays, slots, toInstant } from '../lib/format'

describe('booking time helpers', () => {
  it('offers the next days starting tomorrow', () => {
    const days = nextDays(3, new Date(2030, 0, 31, 15, 0))
    expect(days.map((d) => [d.getMonth(), d.getDate()])).toEqual([
      [1, 1],
      [1, 2],
      [1, 3],
    ])
  })

  it('builds half-hour slots between opening and closing', () => {
    expect(slots(9, 11)).toEqual(['09:00', '09:30', '10:00', '10:30'])
  })

  it('turns a local day and time into the same instant', () => {
    const iso = toInstant(new Date(2030, 4, 10), '14:30')
    const back = new Date(iso)
    expect([back.getDate(), back.getHours(), back.getMinutes()]).toEqual([10, 14, 30])
  })
})
