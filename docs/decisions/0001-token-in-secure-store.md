# 0001. Session token in expo-secure-store

- Status: accepted
- Date: 2026-12-13

## Context

The API issues a Sanctum bearer token per device. Whoever holds it can act as the customer inside one business until
it is revoked.

## Decision

The session (token, tenant slug, user) is stored with `expo-secure-store`, which uses the Android Keystore and the iOS
Keychain. It is read once at startup (`session.hydrate`) and kept in memory afterwards. A 401 or a `tenant_mismatch`
answer clears it, and signing out also revokes the token on the API and clears the query cache.

## Consequences

- The token never touches AsyncStorage, logs or the URL.
- Secure Store has a small size limit (about 2 KB per value): only the session goes there, never cached data.

## Alternatives considered

- AsyncStorage: plain text on disk, readable on a rooted device or from a backup.
