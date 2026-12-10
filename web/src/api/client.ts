import { session } from '../auth/session'

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://127.0.0.1:8000/api/v1'

/** Error returned by the API: `code` is stable and drives the UI, `message` is for humans. */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, code: string, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }

  firstError(field: string): string | undefined {
    return this.fieldErrors[field]?.[0]
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

/**
 * The only place that talks to the API: it adds the token and the tenant header, and turns every error into an
 * ApiError. A 401 or a tenant mismatch ends the session.
 */
export async function api<T>(method: Method, path: string, body?: unknown, tenantOverride?: string): Promise<T> {
  const { token, tenant } = session.get()
  const headers: Record<string, string> = { Accept: 'application/json', 'Content-Type': 'application/json' }
  const slug = tenantOverride ?? tenant
  if (slug) headers['X-Tenant'] = slug
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${BASE_URL}/${path.replace(/^\//, '')}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (response.status === 204) return undefined as T
  const payload = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new ApiError(
      response.status,
      payload.code ?? 'unknown_error',
      payload.message ?? 'Unexpected error',
      payload.errors ?? {},
    )
    if (error.status === 401 || error.code === 'tenant_mismatch') session.clear()
    throw error
  }

  return payload as T
}
