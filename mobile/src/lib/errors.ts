import { ApiError } from '../api/client'
import { translate, type Locale, type MessageKey } from '../i18n'

const known = ['slot_unavailable', 'booking_not_changeable', 'tenant_not_found', 'not_found', 'rate_limited', 'team_uses_panel'] as const

/** User-facing text per API error code. The API's `code` is stable; its `message` (already localized) is a fallback. */
export function errorMessage(error: unknown, locale: Locale): string {
  if (error instanceof ApiError) {
    if (error.code === 'validation_failed') {
      return Object.values(error.fieldErrors)[0]?.[0] ?? translate(locale, 'error.validation')
    }
    if ((known as readonly string[]).includes(error.code)) {
      return translate(locale, `error.${error.code}` as MessageKey)
    }
    return error.message
  }
  return translate(locale, 'error.network')
}
