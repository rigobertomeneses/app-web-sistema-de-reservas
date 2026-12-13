import type { Permission } from '../auth/PermissionsContext'
import type { IconName } from '../components/ui'
import type { MessageKey } from '../i18n'

export interface MenuItem {
  /** Route file inside app/(tabs). */
  name: 'index' | 'bookings' | 'new' | 'notifications' | 'profile'
  title: MessageKey
  icon: IconName
  /** The tab shows only to profiles with this permission. */
  permission: Permission
  /** `action`: the raised round button in the middle; it opens the service picker instead of a screen. */
  variant?: 'action'
}

/** The tab menu, filtered by the profile's permissions in app/(tabs)/_layout.tsx. Five tabs, the middle one raised. */
export const menu: MenuItem[] = [
  { name: 'index', title: 'tabs.home', icon: 'home', permission: 'services.browse' },
  { name: 'bookings', title: 'tabs.bookings', icon: 'calendar', permission: 'bookings.viewOwn' },
  { name: 'new', title: 'tabs.book', icon: 'plus', permission: 'bookings.create', variant: 'action' },
  { name: 'notifications', title: 'tabs.notices', icon: 'bell', permission: 'notices.view' },
  { name: 'profile', title: 'tabs.profile', icon: 'user', permission: 'profile.view' },
]
