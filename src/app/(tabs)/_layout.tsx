import { Tabs } from 'expo-router'
import { Pressable, Text } from 'react-native'
import { useSession } from '../../auth/useSession'
import { colors } from '../../components/ui'

export default function TabsLayout() {
  const { logout } = useSession()
  const signOut = () => (
    <Pressable accessibilityRole="button" onPress={logout} style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
      <Text style={{ color: colors.primary }}>Sign out</Text>
    </Pressable>
  )

  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: colors.primary, headerRight: signOut, tabBarIconStyle: { display: 'none' } }}>
      <Tabs.Screen name="index" options={{ title: 'Services' }} />
      <Tabs.Screen name="bookings" options={{ title: 'My bookings' }} />
    </Tabs>
  )
}
