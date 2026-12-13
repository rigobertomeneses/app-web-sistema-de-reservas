import { Tabs, useRouter } from 'expo-router'
import { useState } from 'react'
import type { ColorValue } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useNotices } from '../../api/queries'
import { usePermissions } from '../../auth/PermissionsContext'
import { BookTabButton } from '../../components/BookTabButton'
import { ServicePicker } from '../../components/ServicePicker'
import { Icon, type IconName } from '../../components/ui'
import { useT } from '../../i18n'
import { useColors } from '../../lib/theme'
import { menu } from '../../navigation/menu'
import { font } from '../../theme'

function tab(icon: IconName) {
  return function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <Icon name={icon} size={focused ? 24 : 22} color={String(color)} />
  }
}

/**
 * Tab menu built from navigation/menu.ts: a tab without the profile's permission is hidden (`href: null`). The middle
 * entry is the raised Book button, which opens the service picker; Notices carries the unread badge.
 */
export default function TabsLayout() {
  const { t } = useT()
  const { can } = usePermissions()
  const router = useRouter()
  const c = useColors()
  const insets = useSafeAreaInsets()
  const unread = useNotices().data?.meta.unread ?? 0
  const [picking, setPicking] = useState(false)

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: c.primary,
          tabBarInactiveTintColor: c.muted,
          tabBarLabelStyle: { fontFamily: font.semibold, fontSize: 12 },
          tabBarStyle: {
            backgroundColor: c.tabBar,
            borderTopColor: c.border,
            // Above the system navigation bar (edge-to-edge on Android).
            height: 66 + insets.bottom,
            paddingTop: 8,
            paddingBottom: insets.bottom + 6,
          },
          tabBarBadgeStyle: { backgroundColor: c.accent, color: '#1C2421', fontFamily: font.bold, fontSize: 11 },
          sceneStyle: { backgroundColor: c.background },
        }}
      >
        {menu.map((item) => {
          const allowed = can(item.permission)
          const action = allowed && item.variant === 'action'
          return (
            <Tabs.Screen
              key={item.name}
              name={item.name}
              options={{
                title: t(item.title),
                tabBarIcon: tab(item.icon),
                href: allowed ? undefined : null,
                tabBarBadge: item.name === 'notifications' && unread > 0 ? (unread > 9 ? '9+' : unread) : undefined,
                tabBarAccessibilityLabel: item.name === 'notifications' && unread > 0 ? `${t(item.title)}, ${t('notices.unreadCount', { count: unread })}` : undefined,
                ...(action ? { tabBarButton: () => <BookTabButton label={t(item.title)} onPress={() => setPicking(true)} /> } : null),
              }}
            />
          )
        })}
      </Tabs>
      <ServicePicker
        visible={picking}
        onClose={() => setPicking(false)}
        onPick={(id) => {
          setPicking(false)
          router.push(`/book/${id}`)
        }}
      />
    </>
  )
}
