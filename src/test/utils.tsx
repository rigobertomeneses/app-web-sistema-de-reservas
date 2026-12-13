import { render } from '@testing-library/react-native'
import { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ReactElement } from 'react'
import { Provider } from 'react-redux'
import { setAdapter } from '../api/client'
import { makeStore } from '../store'

/** Renders with a fresh Redux store (Spanish by default) and returns the store to dispatch on it. */
export async function renderWithStore(ui: ReactElement, store = makeStore()) {
  const result = await render(<Provider store={store}>{ui}</Provider>)
  return { ...result, store }
}

export type Reply = [number, unknown]

/** Answers axios requests by "METHOD path" (prefix match) and records them. */
export function mockApi(routes: Record<string, Reply | ((config: InternalAxiosRequestConfig) => Reply)>) {
  const calls: InternalAxiosRequestConfig[] = []
  setAdapter(async (config) => {
    calls.push(config)
    const key = Object.keys(routes).find((route) => {
      const [method, path] = route.split(' ')
      return method === config.method?.toUpperCase() && config.url?.startsWith(path)
    })
    const route = key ? routes[key] : undefined
    const [status, data] = !route ? [500, { code: 'unexpected_call' }] : typeof route === 'function' ? route(config) : route
    const response = { data, status, statusText: String(status), headers: {}, config }
    // Same rule as axios' default adapters: non-2xx rejects.
    if (status >= 200 && status < 300) return response
    throw new AxiosError(`HTTP ${status}`, 'ERR_BAD_RESPONSE', config, null, response)
  })
  return calls
}

export const business = { slug: 'lumen', name: 'Lumen Spa', timezone: 'America/Mexico_City', cancellation_cutoff_hours: 24 }
export const customer = { id: 7, name: 'Casey Morgan', email: 'customer@example.com', role: 'customer' as const }
