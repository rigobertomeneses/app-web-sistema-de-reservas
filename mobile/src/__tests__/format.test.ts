import { formatDay, formatMoney, formatTime, nextDays, overlapsAny, serviceIcon, slots, zonedInstant } from '../lib/format'

describe('booking time helpers', () => {
  it('offers the next days after today in the business', () => {
    // 03:00 UTC on Feb 1 is still Jan 31 in Mexico City.
    expect(nextDays(3, 'America/Mexico_City', new Date('2030-02-01T03:00:00Z'))).toEqual([
      '2030-02-01',
      '2030-02-02',
      '2030-02-03',
    ])
  })

  it('builds half-hour slots between opening and closing', () => {
    expect(slots(9, 11)).toEqual(['09:00', '09:30', '10:00', '10:30'])
  })

  it('turns a time picked in the business into the right instant, and back', () => {
    const iso = zonedInstant('2030-05-10', '14:30', 'America/Bogota')
    expect(iso).toBe('2030-05-10T19:30:00.000Z')
    expect(formatTime(iso, 'America/Bogota')).toBe('14:30')
  })

  it('handles daylight saving time', () => {
    expect(zonedInstant('2030-07-01', '10:00', 'Europe/Madrid')).toBe('2030-07-01T08:00:00.000Z')
    expect(zonedInstant('2030-01-15', '10:00', 'Europe/Madrid')).toBe('2030-01-15T09:00:00.000Z')
  })

  it('uses the same overlap rule as the API: touching intervals are free', () => {
    const busy = [{ starts_at: '2030-05-10T15:00:00Z', ends_at: '2030-05-10T16:00:00Z' }]
    expect(overlapsAny('2030-05-10T14:30:00Z', 30, busy)).toBe(false)
    expect(overlapsAny('2030-05-10T14:30:00Z', 60, busy)).toBe(true)
    expect(overlapsAny('2030-05-10T16:00:00Z', 30, busy)).toBe(false)
  })

  it('formats days and money in the chosen language', () => {
    expect(formatDay('2030-05-13T17:00:00Z', 'America/Bogota', 'es')).toMatch(/^Lun 13 may/i)
    expect(formatDay('2030-05-13T17:00:00Z', 'America/Bogota', 'en')).toMatch(/^Mon/)
    expect(formatMoney(6000, 'es')).toBe('$60')
  })
})

describe('serviceIcon', () => {
  it('picks an icon from the service name', () => {
    expect(serviceIcon('Corte clásico')).toBe('scissors')
    expect(serviceIcon('Masaje relajante')).toBe('wind')
    expect(serviceIcon('Something else')).toBe('star')
  })
})
