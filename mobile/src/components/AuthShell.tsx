import type { ReactNode } from 'react'
import { Image, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { space } from '../theme'
import { LanguageToggle } from './LanguageToggle'
import { T, useStyles } from './ui'
import { useColors } from '../lib/theme'

// The same Turnia mark as the app icon and both splash screens.
const logo = require('../../assets/logo.png')

/** Brand mark, title and the language switch around the sign-in and register forms. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const styles = useStyles()
  const c = useColors()
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={[styles.content, { flexGrow: 1, justifyContent: 'center' }]}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ alignItems: 'center', marginBottom: space.xxl }}>
            <Image source={logo} style={{ width: 104, height: 104, marginBottom: space.sm }} accessibilityIgnoresInvertColors />
            <T variant="title" accessibilityRole="header">
              {title}
            </T>
            <T style={{ color: c.muted, textAlign: 'center', marginTop: space.sm, maxWidth: 280 }}>{subtitle}</T>
          </View>
          {children}
          <View style={{ alignItems: 'center', marginTop: space.xxl }}>
            <LanguageToggle />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
