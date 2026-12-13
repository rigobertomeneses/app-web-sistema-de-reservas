import { isRunningInExpoGo } from 'expo'
import Constants from 'expo-constants'
import { Platform } from 'react-native'
import { api } from '../api/client'
import type { Locale } from '../i18n'

type Notifications = typeof import('expo-notifications')

/**
 * Push notifications, ready to switch on. The API sends through Expo's push service (ADR 0008); a device takes part
 * when it runs a development or store build linked to an Expo project (`extra.eas.projectId`). Expo Go on Android
 * has no remote push since SDK 53, so there the module is never loaded and the settings screen says so.
 */
export function pushSupported(): boolean {
  return !isRunningInExpoGo() && Boolean(projectId())
}

function projectId(): string | undefined {
  const extra = Constants.expoConfig?.extra as { eas?: { projectId?: string } } | undefined
  return extra?.eas?.projectId ?? Constants.easConfig?.projectId
}

let loaded: Promise<Notifications> | null = null
const notifications = () => (loaded ??= import('expo-notifications'))

/** Once at startup: show notices that arrive with the app open, and a high-importance Android channel. */
export async function configurePush(): Promise<void> {
  if (!pushSupported()) return
  const n = await notifications()
  n.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: true }),
  })
  if (Platform.OS === 'android') {
    await n.setNotificationChannelAsync('default', {
      name: 'Turnia',
      importance: n.AndroidImportance.HIGH,
      lightColor: '#F2A65A',
    })
  }
}

export type PushResult = { ok: true; token: string } | { ok: false; reason: 'unsupported' | 'denied' }

/** Asks for permission (only when the customer turns push on), gets the Expo token and registers it with the API. */
export async function enablePush(locale: Locale): Promise<PushResult> {
  const id = projectId()
  if (!pushSupported() || !id) return { ok: false, reason: 'unsupported' }
  const n = await notifications()
  let { status } = await n.getPermissionsAsync()
  if (status !== 'granted') status = (await n.requestPermissionsAsync()).status
  if (status !== 'granted') return { ok: false, reason: 'denied' }
  const { data: token } = await n.getExpoPushTokenAsync({ projectId: id })
  await api('POST', 'push-tokens', { token, platform: Platform.OS === 'ios' ? 'ios' : 'android', locale })
  return { ok: true, token }
}

/** Forgets this device on the server: the customer turned push off or is signing out. */
export async function disablePush(token: string): Promise<void> {
  await api('DELETE', 'push-tokens', { token })
}

/** Calls `open` with the booking of a push the customer tapped. Returns the unsubscribe function. */
export async function onPushOpened(open: (bookingId: number | null) => void): Promise<() => void> {
  if (!pushSupported()) return () => undefined
  const n = await notifications()
  const subscription = n.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data as { booking_id?: number } | undefined
    open(typeof data?.booking_id === 'number' ? data.booking_id : null)
  })
  return () => subscription.remove()
}
