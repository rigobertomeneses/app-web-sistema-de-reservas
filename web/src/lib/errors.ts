import { ApiError } from '../api/client'
import { i18n, translate, type Locale, type MessageKey } from '../i18n'

const known = ['slot_unavailable', 'booking_not_changeable', 'forbidden', 'not_found', 'tenant_not_found', 'rate_limited']

/** User-facing text per API error code. The API's `code` is stable; its `message` (already localised) is a fallback. */
export function errorMessage(error: unknown, locale: Locale = i18n.get()): string {
  if (error instanceof ApiError) {
    if (error.code === 'validation_failed') return translate(locale, 'error.validation')
    if (error.code === 'customer_in_panel') return translate(locale, 'login.customersUseApp')
    if (known.includes(error.code)) return translate(locale, `error.${error.code}` as MessageKey)
    return error.message
  }
  return translate(locale, 'error.network')
}

export function fieldError(error: unknown, field: string): string | undefined {
  return error instanceof ApiError ? error.firstError(field) : undefined
}
