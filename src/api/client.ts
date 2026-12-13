import { AxiosError, create, type AxiosAdapter } from 'axios'
import { tokenStorage } from '../auth/tokenStorage'

// Android emulator reaches the host machine at 10.0.2.2; set EXPO_PUBLIC_API_URL for a phone or another host.
const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000/api/v1'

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

interface StoreBridge {
  getTenant: () => string | null
  getLocale: () => string
  onUnauthorized: () => void
}

let bridge: StoreBridge = { getTenant: () => null, getLocale: () => 'es', onUnauthorized: () => undefined }

/** Called once by the store: the client reads state through this bridge instead of importing the store. */
export function bindStore(next: StoreBridge) {
  bridge = next
}

/** The only HTTP client of the app, same contract as the admin panel. */
export const http = create({ baseURL: BASE_URL, timeout: 15_000, headers: { Accept: 'application/json' } })

/** Request interceptor: token from the keychain, tenant and language from the store. */
http.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  if (!config.headers.has('X-Tenant') && bridge.getTenant()) config.headers.set('X-Tenant', bridge.getTenant())
  // The API answers its messages (validation included) in the app's language; the stable `code` drives the UI.
  config.headers.set('Accept-Language', bridge.getLocale())
  return config
})

/** Response interceptor: one error type for the whole app, and the session ends on a 401 or a tenant mismatch. */
http.interceptors.response.use(
  (response) => {
    // A success without a JSON body is a broken answer: fail loudly instead of handing `undefined` to the screens.
    if (response.status !== 204 && (response.data === null || typeof response.data !== 'object')) {
      throw new ApiError(502, 'invalid_response', 'The server sent an unreadable answer.')
    }
    return response
  },
  (error: unknown) => {
    if (error instanceof ApiError) return Promise.reject(error)
    if (error instanceof AxiosError && error.response) {
      const payload = (error.response.data ?? {}) as { code?: string; message?: string; errors?: Record<string, string[]> }
      const apiError = new ApiError(
        error.response.status,
        payload.code ?? 'unknown_error',
        payload.message ?? 'Unexpected error',
        payload.errors ?? {},
      )
      if (apiError.status === 401 || apiError.code === 'tenant_mismatch') bridge.onUnauthorized()
      return Promise.reject(apiError)
    }
    // No response at all: network down, timeout or the server unreachable.
    return Promise.reject(error)
  },
)

type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'

/** Typed helper used by queries and thunks. `tenant` overrides X-Tenant before a session exists (sign in). */
export async function api<T>(method: Method, path: string, body?: unknown, tenant?: string): Promise<T> {
  const response = await http.request<T>({
    method,
    url: path.replace(/^\//, ''),
    data: body,
    headers: tenant ? { 'X-Tenant': tenant } : undefined,
  })
  return response.data
}

const networkAdapter = http.defaults.adapter

/** For tests: answer requests without a network; call with nothing to restore the real one. */
export function setAdapter(adapter?: AxiosAdapter) {
  http.defaults.adapter = adapter ?? networkAdapter
}
