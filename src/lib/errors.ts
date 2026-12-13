import { ApiError } from '../api/client'

/** User-facing text per API error code. The API's `code` is stable; its `message` is a fallback. */
const messages: Record<string, string> = {
  slot_unavailable: 'That time is already taken. Pick another time or person.',
  booking_not_changeable: 'This booking is cancelled or has already started.',
  tenant_not_found: 'There is no business with that identifier.',
  not_found: 'This booking no longer exists.',
  rate_limited: 'Too many attempts. Wait a minute and try again.',
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'validation_failed') {
      const first = Object.values(error.fieldErrors)[0]?.[0]
      return first ?? 'Check the form and try again.'
    }
    return messages[error.code] ?? error.message
  }
  return 'Could not reach the server. Check your connection and try again.'
}
