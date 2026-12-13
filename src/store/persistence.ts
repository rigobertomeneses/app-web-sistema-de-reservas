import AsyncStorage from '@react-native-async-storage/async-storage'
import type { AuthState } from './authSlice'
import type { PreferencesState } from './preferencesSlice'

const KEY = 'turnia/state/v1'

/** What survives a restart in AsyncStorage: preferences and the signed-in profile. Never the token. */
export interface PersistedState {
  preferences: PreferencesState
  auth: Pick<AuthState, 'tenant' | 'user' | 'business'>
}

export async function loadPersisted(): Promise<Partial<PersistedState>> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Partial<PersistedState>) : {}
  } catch {
    return {}
  }
}

export async function savePersisted(state: PersistedState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined)
}
