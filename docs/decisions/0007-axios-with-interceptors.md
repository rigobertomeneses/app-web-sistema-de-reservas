# 0007. axios with interceptors as the only HTTP code

- Status: accepted
- Date: 2026-12-13

## Context

Every request needs the bearer token, the `X-Tenant` header and `Accept-Language`; every error must become one shape
the screens understand, and a revoked or foreign token must end the session wherever it shows up.

## Decision

`src/api/client.ts` creates one axios instance (`baseURL` from `EXPO_PUBLIC_API_URL`, 15 s timeout, JSON):

- **Request interceptor:** adds `Authorization` from `tokenStorage`, `X-Tenant` from the store (unless the call sets
  one, as sign-in does) and `Accept-Language` from the preferences.
- **Response interceptor:** a successful answer that is not JSON becomes `invalid_response`; an HTTP error becomes an
  `ApiError(status, code, message, errors)`. A 401 or `tenant_mismatch` clears the token and dispatches `signedOut`.

The client reaches the store through a small `bindStore` bridge, so `client.ts` does not import the store and the
tests can bind their own.

## Consequences

- Screens and queries call `api<T>(method, path, body)` and only ever see `ApiError` with a stable `code`.
- Tests replace the network with an axios adapter (`setAdapter`) instead of mocking `fetch`.

## Alternatives considered

- **fetch with a wrapper** (the first version): works, but interceptors, timeouts and adapters had to be written by hand.
