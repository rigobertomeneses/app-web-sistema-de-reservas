import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Locale } from '../i18n'
import type { ThemePreference } from '../lib/theme'

export interface PreferencesState {
  locale: Locale
  /** Last business the customer used, to prefill the sign-in form. */
  lastBusiness: string
  /** Light, dark or follow the phone. */
  theme: ThemePreference
  /** Expo push token registered with the API from this device, to unregister it on sign-out. */
  pushToken: string | null
}

const initialState: PreferencesState = { locale: 'es', lastBusiness: '', theme: 'system', pushToken: null }

export const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    localeChanged: (state, action: PayloadAction<Locale>) => {
      state.locale = action.payload
    },
    lastBusinessChanged: (state, action: PayloadAction<string>) => {
      state.lastBusiness = action.payload
    },
    themeChanged: (state, action: PayloadAction<ThemePreference>) => {
      state.theme = action.payload
    },
    pushTokenChanged: (state, action: PayloadAction<string | null>) => {
      state.pushToken = action.payload
    },
    preferencesRestored: (state, action: PayloadAction<Partial<PreferencesState>>) => ({ ...state, ...action.payload }),
  },
})

export const { localeChanged, lastBusinessChanged, themeChanged, pushTokenChanged, preferencesRestored } = preferencesSlice.actions
