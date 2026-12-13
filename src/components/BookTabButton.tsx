import { LinearGradient } from 'expo-linear-gradient'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { makeStyles, useColors } from '../lib/theme'
import { font } from '../theme'
import { Icon } from './ui'

const SIZE = 62

/** The raised round button in the middle of the tab bar: the app's main action, a little brighter than the rest. */
export function BookTabButton({ label, onPress }: { label: string; onPress: () => void }) {
  const c = useColors()
  const local = useLocal()
  return (
    <View style={local.slot}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        hitSlop={6}
        style={({ pressed }) => [local.ring, pressed && { transform: [{ scale: 0.94 }] }]}
      >
        <LinearGradient colors={c.action} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={local.circle}>
          <Icon name="plus" size={28} color={c.onPrimary} />
        </LinearGradient>
      </Pressable>
      <Text style={local.label} numberOfLines={1}>
        {label}
      </Text>
    </View>
  )
}

const useLocal = makeStyles((c) =>
  StyleSheet.create({
    // The label sits on the same line as the other tabs' labels; the circle rises above the bar.
    slot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 1 },
    ring: {
      position: 'absolute',
      top: -40,
      width: SIZE + 8,
      height: SIZE + 8,
      borderRadius: (SIZE + 8) / 2,
      backgroundColor: c.tabBar,
      borderWidth: 3,
      borderColor: c.accent,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 10,
      shadowColor: c.shadow,
      shadowOpacity: 0.28,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
    },
    circle: { width: SIZE - 2, height: SIZE - 2, borderRadius: (SIZE - 2) / 2, alignItems: 'center', justifyContent: 'center' },
    label: { fontFamily: font.bold, fontSize: 12, lineHeight: 16, color: c.ink },
  }),
)
