import { describe, expect, it } from 'vitest'
import { fromLocalInput, toLocalInput } from './format'
import { errorMessage } from './errors'
import { ApiError } from '../api/client'

describe('datetime-local conversion', () => {
  it('round-trips the same instant', () => {
    const iso = '2026-12-11T15:30:00.000Z'
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso)
  })
})

describe('error messages', () => {
  it('maps stable API codes to user text', () => {
    expect(errorMessage(new ApiError(409, 'slot_unavailable', 'x'))).toMatch(/already booked/)
  })

  it('falls back to the API message for unknown codes', () => {
    expect(errorMessage(new ApiError(400, 'something_new', 'Server says no'))).toBe('Server says no')
  })

  it('explains network failures', () => {
    expect(errorMessage(new TypeError('Failed to fetch'))).toMatch(/Could not reach the server/)
  })
})
