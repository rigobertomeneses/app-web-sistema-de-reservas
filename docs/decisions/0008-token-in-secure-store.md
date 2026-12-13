# 0008. Session token in expo-secure-store

- Status: accepted (updated by [0013](0013-redux-and-async-storage.md))
- Date: 2026-12-13

## Context

The API issues a Sanctum bearer token per device. Whoever holds it can act as the customer inside one business until
it is revoked.

## Decision

The token is stored with `expo-secure-store` (`src/auth/tokenStorage.ts`), which uses the Android Keystore and the iOS
Keychain. It is read once at startup and kept in memory, so the request interceptor reads it synchronously. A 401 or a
`tenant_mismatch` answer clears it; signing out also revokes it on the API and clears the query cache.

Since [0013](0013-redux-and-async-storage.md) only the token goes to the keychain. The rest of the session (tenant,
user, business) and the preferences are not secret and live in Redux, persisted to AsyncStorage.

## Consequences

- The token never touches AsyncStorage, Redux, logs or the URL. A test checks that AsyncStorage never holds it.
- Secure Store has a small size limit (about 2 KB per value): one short string fits with room to spare.
- Startup needs both halves: without the token or without the profile, `bootstrap()` signs out cleanly.

## Alternatives considered

- AsyncStorage for the token: plain text on disk, readable on a rooted device or from a backup.
