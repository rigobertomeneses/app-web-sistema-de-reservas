import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/client'
import { errorMessage } from './errors'
import {
  addDays,
  businessDate,
  formatDay,
  formatMoney,
  formatTime,
  minutesOfDay,
  overlapsAny,
  shortName,
  signed,
  zonedInstant,
} from './format'

describe('business timezone', () => {
  it('turns a wall time in the business into the right UTC instant', () => {
    expect(zonedInstant('2030-03-04', '10:00', 'America/Bogota')).toBe('2030-03-04T15:00:00.000Z')
  })

  it('handles a daylight-saving change', () => {
    // Madrid moves to summer time on 2030-03-31: 10:00 is UTC+2 that day, UTC+1 the day before.
    expect(zonedInstant('2030-03-30', '10:00', 'Europe/Madrid')).toBe('2030-03-30T09:00:00.000Z')
    expect(zonedInstant('2030-03-31', '10:00', 'Europe/Madrid')).toBe('2030-03-31T08:00:00.000Z')
  })

  it('reads days and times in the business, not in the browser', () => {
    const late = '2030-03-05T01:00:00Z' // 20:00 on March 4 in Bogota
    expect(businessDate(late, 'America/Bogota')).toBe('2030-03-04')
    expect(formatTime(late, 'America/Bogota')).toBe('20:00')
    expect(minutesOfDay(late, 'America/Bogota')).toBe(20 * 60)
    expect(formatDay(late, 'America/Bogota', 'es')).toBe('Lun 4 mar')
  })

  it('adds days across months', () => {
    expect(addDays('2030-02-28', 1)).toBe('2030-03-01')
    expect(addDays('2030-03-01', -1)).toBe('2030-02-28')
  })
})

describe('formatting', () => {
  it('prints money with a plain symbol and no empty cents', () => {
    expect(formatMoney(3500, 'es')).toBe('$35')
    expect(formatMoney(124000, 'en')).toBe('$1,240')
    expect(formatMoney(2550, 'en')).toBe('$25.50')
  })

  it('signs deltas and shortens names', () => {
    expect([signed(2), signed(-1), signed(0)]).toEqual(['+2', '−1', '0'])
    expect(shortName('Casey Morgan')).toBe('Casey M.')
  })

  it('detects overlaps with the same rule as the API (touching ends are free)', () => {
    const busy = [{ starts_at: '2030-03-04T15:00:00Z', ends_at: '2030-03-04T16:00:00Z' }]
    expect(overlapsAny('2030-03-04T15:30:00Z', 30, busy)).toBe(true)
    expect(overlapsAny('2030-03-04T14:30:00Z', 30, busy)).toBe(false)
    expect(overlapsAny('2030-03-04T16:00:00Z', 30, busy)).toBe(false)
  })
})

describe('error messages', () => {
  it('maps stable API codes to text in the chosen language', () => {
    expect(errorMessage(new ApiError(409, 'slot_unavailable', 'x'), 'es')).toMatch(/ya está ocupado/)
    expect(errorMessage(new ApiError(409, 'slot_unavailable', 'x'), 'en')).toMatch(/already taken/)
  })

  it('falls back to the API message (already localised) for unknown codes', () => {
    expect(errorMessage(new ApiError(400, 'something_new', 'El servidor dice que no'), 'es')).toBe('El servidor dice que no')
  })

  it('explains network failures', () => {
    expect(errorMessage(new TypeError('Failed to fetch'), 'es')).toMatch(/No pudimos conectar/)
  })
})
