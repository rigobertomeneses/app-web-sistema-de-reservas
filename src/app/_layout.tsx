import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack, useRouter } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider } from 'react-redux'
import { ApiError } from '../api/client'
import { PermissionsProvider } from '../auth/PermissionsContext'
import { useSession } from '../auth/useSession'
import { AnimatedSplash } from '../components/AnimatedSplash'
import { store } from '../store'
import { bootstrap } from '../store/authThunks'
import { configurePush, onPushOpened } from '../lib/push'
import { useColors, useScheme } from '../lib/theme'
import { brand } from '../theme'

// The native splash stays up until the JS splash (same color and logo) is drawn: no white flash in between.
void SplashScreen.preventAutoHideAsync().catch(() => undefined)

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // A 4xx will not fix itself by retrying; network errors and 5xx get one more try.
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1,
    },
  },
})

/**
 * Providers, from the outside in: safe area, Redux (session and preferences), permissions (from the role),
 * TanStack Query (server state). Then the router with protected stacks.
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Provider store={store}>
        <PermissionsProvider>
          <QueryClientProvider client={queryClient}>
            <AppNavigator />
          </QueryClientProvider>
        </PermissionsProvider>
      </Provider>
    </SafeAreaProvider>
  )
}

function AppNavigator() {
  const { ready, signedIn } = useSession()
  const [splash, setSplash] = useState(true)
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  })

  const router = useRouter()

  useEffect(() => {
    void store.dispatch(bootstrap())
    void configurePush()
  }, [])

  useEffect(() => {
    if (!signedIn) return
    // A tapped push opens its booking; without one, the inbox.
    let unsubscribe = () => undefined as void
    void onPushOpened((bookingId) => router.push(bookingId ? `/bookings/${bookingId}` : '/notifications')).then((off) => {
      unsubscribe = off
    })
    return () => unsubscribe()
  }, [signedIn, router])

  useEffect(() => {
    // Another person's cached data must not survive a sign-out.
    if (!signedIn) queryClient.clear()
  }, [signedIn])

  const appReady = ready && fontsLoaded
  const c = useColors()
  const scheme = useScheme()

  return (
    <View style={{ flex: 1, backgroundColor: brand.primary }} onLayout={() => void SplashScreen.hideAsync().catch(() => undefined)}>
      <StatusBar style={splash || scheme === 'dark' ? 'light' : 'dark'} />
      {appReady ? (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }}>
          <Stack.Protected guard={signedIn}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="book/[serviceId]" />
            <Stack.Screen name="booked/[id]" options={{ gestureEnabled: false }} />
            <Stack.Screen name="bookings/[id]" />
            <Stack.Screen name="settings" />
          </Stack.Protected>
          <Stack.Protected guard={!signedIn}>
            <Stack.Screen name="login" />
            <Stack.Screen name="register" />
          </Stack.Protected>
        </Stack>
      ) : null}
      {splash ? <AnimatedSplash done={appReady} fontsLoaded={fontsLoaded} onFinished={() => setSplash(false)} /> : null}
    </View>
  )
}
