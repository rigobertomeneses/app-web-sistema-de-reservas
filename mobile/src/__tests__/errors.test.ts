import { ApiError } from '../api/client'
import { errorMessage } from '../lib/errors'

describe('errorMessage', () => {
  it('shows the first field error of a validation failure, as the API wrote it', () => {
    const error = new ApiError(422, 'validation_failed', 'Invalid', { starts_at: ['Elige una fecha y hora futura.'] })
    expect(errorMessage(error, 'es')).toBe('Elige una fecha y hora futura.')
  })

  it('maps a taken slot to plain words in the chosen language', () => {
    expect(errorMessage(new ApiError(409, 'slot_unavailable', 'x'), 'es')).toMatch(/se acaba de ocupar/)
    expect(errorMessage(new ApiError(409, 'slot_unavailable', 'x'), 'en')).toMatch(/just taken/)
  })

  it('explains a network failure', () => {
    expect(errorMessage(new TypeError('Network request failed'), 'es')).toMatch(/No pudimos conectar/)
  })
})
