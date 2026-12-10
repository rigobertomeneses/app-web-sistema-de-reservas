import { ApiError } from '../api/client'

/** User-facing text per API error code. The API's `code` is stable; its `message` is a fallback. */
const messages: Record<string, string> = {
  slot_unavailable: 'That staff member is already booked at that time. Pick another time or person.',
  booking_not_changeable: 'This booking is cancelled or has already started, so it cannot be changed.',
  forbidden: 'Your role is not allowed to do this.',
  not_found: 'This record does not exist in this business.',
  tenant_not_found: 'There is no business with that identifier.',
  rate_limited: 'Too many attempts. Wait a minute and try again.',
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.code === 'validation_failed') return 'Check the highlighted fields.'
    return messages[error.code] ?? error.message
  }
  return 'Could not reach the server. Check your connection and try again.'
}

export function fieldError(error: unknown, field: string): string | undefined {
  return error instanceof ApiError ? error.firstError(field) : undefined
}
