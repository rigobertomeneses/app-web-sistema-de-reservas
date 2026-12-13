import { ApiError } from '../api/client'
import { errorMessage } from '../lib/errors'

describe('errorMessage', () => {
  it('shows the first field error of a validation failure', () => {
    const error = new ApiError(422, 'validation_failed', 'Invalid', { starts_at: ['The start must be in the future.'] })
    expect(errorMessage(error)).toBe('The start must be in the future.')
  })

  it('maps a taken slot to plain words', () => {
    expect(errorMessage(new ApiError(409, 'slot_unavailable', 'x'))).toMatch(/already taken/)
  })

  it('explains a network failure', () => {
    expect(errorMessage(new TypeError('Network request failed'))).toMatch(/Could not reach the server/)
  })
})
