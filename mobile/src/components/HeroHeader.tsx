import { LinearGradient } from 'expo-linear-gradient'
import { useFocusEffect } from 'expo-router'
import { setStatusBarStyle } from 'expo-status-bar'
import { useCallback, type ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useT } from '../i18n'
import { radius, space } from '../theme'
import { Icon, T } from './ui'
import { useColors, useScheme } from '../lib/theme'

/**
 * Brand header with a background: petrol gradient, a decorative ring and rounded bottom corners. It draws under the
 * status bar and pads itself with the safe area. `overlap` leaves room for a card that sits half over it.
 */
export function HeroHeader({
  eyebrow,
  title,
  right,
  onBack,
  overlap = 0,
  children,
}: {
  eyebrow?: ReactNode
  title: string
  right?: ReactNode
  onBack?: () => void
  overlap?: number
  children?: ReactNode
}) {
  const c = useColors()
  const scheme = useScheme()
  const insets = useSafeAreaInsets()
  // White status bar icons over the green header; the screen without one gets the theme's again.
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle('light')
      return () => setStatusBarStyle(scheme === 'dark' ? 'light' : 'dark')
    }, [scheme]),
  )
  const { t } = useT()
  return (
    <LinearGradient
      colors={c.hero}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[local.hero, { paddingTop: insets.top + space.lg, paddingBottom: space.xl + overlap }]}
    >
      <View pointerEvents="none" style={local.ring} />
      <View pointerEvents="none" style={local.glow} />
      <View style={local.row}>
        {onBack ? (
          <Pressable accessibilityRole="button" accessibilityLabel={t('book.back')} onPress={onBack} style={local.back} hitSlop={6}>
            <Icon name="chevron-left" size={22} color={c.white} />
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          {eyebrow ? (
            <T variant="small" style={{ color: '#CFE3DD' }} numberOfLines={1}>
              {eyebrow}
            </T>
          ) : null}
          <T variant="title" accessibilityRole="header" style={{ color: c.white }} numberOfLines={2}>
            {title}
          </T>
        </View>
        {right}
      </View>
      {children}
    </LinearGradient>
  )
}

const local = StyleSheet.create({
  hero: {
    paddingHorizontal: space.xl,
    borderBottomLeftRadius: radius.xl + 6,
    borderBottomRightRadius: radius.xl + 6,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  back: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1.5,
    borderColor: 'rgba(242,166,90,0.28)',
    top: -120,
    right: -90,
  },
  glow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -90,
    left: -60,
  },
})
