import * as SecureStore from 'expo-secure-store'

const KEY = 'turnia-token'
let cached: string | null = null

/**
 * The bearer token is the one secret the app holds, so it lives in the platform keychain (expo-secure-store) and
 * nowhere else: not in Redux, not in AsyncStorage (ADR 0001). Reads are synchronous from memory for the interceptor.
 */
export const tokenStorage = {
  get: () => cached,
  async load() {
    cached = await SecureStore.getItemAsync(KEY).catch(() => null)
    return cached
  },
  async save(token: string) {
    cached = token
    await SecureStore.setItemAsync(KEY, token)
  },
  async clear() {
    cached = null
    await SecureStore.deleteItemAsync(KEY).catch(() => undefined)
  },
}
