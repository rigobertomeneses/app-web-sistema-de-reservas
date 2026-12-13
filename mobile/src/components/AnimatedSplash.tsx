import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import { Animated, Easing, Image, StyleSheet, View } from 'react-native'
import { useT } from '../i18n'
import { brand, palettes, space } from '../theme'
import { T } from './ui'

// Same image as the native splash (app.json, expo-splash-screen): the hand-off between both is seamless.
const logo = require('../../assets/logo.png')

/**
 * Continues the native splash (same color and logo) while the session and fonts load, then fades out. `done`
 * flips to true when the app is ready; `onFinished` unmounts it after the fade.
 */
export function AnimatedSplash({ done, onFinished, fontsLoaded }: { done: boolean; onFinished: () => void; fontsLoaded: boolean }) {
  const { t } = useT()
  // The logo starts exactly where the native splash leaves it (centered, 140 pt) so the hand-off is invisible; only
  // the wordmark and the tagline animate in below it.
  const [reveal] = useState(() => new Animated.Value(0))
  const [opacity] = useState(() => new Animated.Value(1))

  useEffect(() => {
    if (!fontsLoaded) return
    Animated.timing(reveal, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [fontsLoaded, reveal])

  useEffect(() => {
    if (!done) return
    Animated.timing(opacity, { toValue: 0, duration: 380, delay: 450, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(
      ({ finished }) => finished && onFinished(),
    )
  }, [done, onFinished, opacity])

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]} accessibilityElementsHidden>
      <LinearGradient colors={palettes.light.hero} style={local.fill}>
        <View style={local.ring} />
        <Image source={logo} style={local.logo} accessibilityIgnoresInvertColors />
        {fontsLoaded ? (
          <Animated.View
            style={[
              local.words,
              { opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] },
            ]}
          >
            <T style={local.name}>Turnia</T>
            <T style={local.tagline}>{t('splash.tagline')}</T>
          </Animated.View>
        ) : null}
      </LinearGradient>
    </Animated.View>
  )
}

// Same width as `imageWidth` of the expo-splash-screen plugin in app.json.
const LOGO = 140

const local = StyleSheet.create({
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  ring: {
    position: 'absolute',
    width: 420,
    height: 420,
    borderRadius: 210,
    borderWidth: 1.5,
    borderColor: 'rgba(242,166,90,0.2)',
    top: -140,
    right: -200,
  },
  logo: { width: LOGO, height: LOGO },
  words: { position: 'absolute', top: '50%', marginTop: LOGO / 2 + space.lg, alignItems: 'center' },
  name: { fontSize: 38, lineHeight: 46, color: brand.white, fontFamily: 'PlusJakartaSans_800ExtraBold' },
  tagline: { marginTop: space.xs, color: '#CFE3DD', fontSize: 15 },
})
