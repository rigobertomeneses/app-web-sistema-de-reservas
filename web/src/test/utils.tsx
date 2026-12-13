import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'
import type { Role } from '../api/types'
import { session } from '../auth/session'

/** Replies to fetch calls in order: each item is [status, json body]. Returns the mock to inspect requests. */
export function mockFetch(...replies: Array<[number, unknown]>) {
  const queue = [...replies]
  const fn = vi.fn(async () => {
    const [status, body] = queue.shift() ?? [500, { code: 'unexpected_call' }]
    return new Response(status === 204 ? null : JSON.stringify(body), { status })
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

type Reply = [number, unknown] | ((body: unknown) => [number, unknown])

/**
 * Replies by route instead of by order, for screens that fire several queries at once:
 * `{ 'GET services': [200, {...}], 'POST bookings': (body) => [409, {...}] }`. A key matches the start of the path.
 */
export function mockApi(routes: Record<string, Reply>) {
  const fn = vi.fn(async (url: string, init?: RequestInit) => {
    const path = url.replace(/^.*\/api\/v1\//, '')
    const method = init?.method ?? 'GET'
    const key = Object.keys(routes)
      .filter((route) => {
        const [m, p] = route.split(' ')
        return m === method && path.startsWith(p)
      })
      .sort((a, b) => b.length - a.length)[0]
    const route = key ? routes[key] : undefined
    const body = init?.body ? JSON.parse(String(init.body)) : undefined
    const [status, json] = !route ? [500, { code: 'unexpected_call', message: `${method} ${path}` }] : typeof route === 'function' ? route(body) : route
    return new Response(status === 204 ? null : JSON.stringify(json), { status })
  })
  vi.stubGlobal('fetch', fn)
  return fn
}

export const business = { slug: 'northwind', name: 'Northwind Barbers', timezone: 'America/Bogota', cancellation_cutoff_hours: 12 }

export function signIn(role: Role = 'owner') {
  session.set({
    token: 't',
    tenant: 'northwind',
    user: { id: 1, name: 'Nora Owens', email: 'owner@example.com', role },
    business,
  })
}

export const page = <T,>(data: T[]) => ({ data, meta: { current_page: 1, last_page: 1, total: data.length, from: 1, to: data.length } })

export function renderRoute(path: string, routes: Array<{ path: string; element: ReactElement }>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}
