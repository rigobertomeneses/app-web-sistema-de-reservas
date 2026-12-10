import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { vi } from 'vitest'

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

export function renderRoute(path: string, routes: Array<{ path: string; element: ReactElement }>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}
