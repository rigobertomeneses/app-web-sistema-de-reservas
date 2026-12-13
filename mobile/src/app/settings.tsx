import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNoticePreferences, useUpdateNoticePreference } from '../api/queries'
import type { NoticeChannel, NoticeType } from '../api/types'
import { Banner, Card, ErrorState, Icon, Loading, ScreenHeader, Segmented, T, useStyles, type IconName } from '../components/ui'
import { useT, type MessageKey } from '../i18n'
import { disablePush, enablePush, pushSupported } from '../lib/push'
import { makeStyles, useColors, type ThemePreference } from '../lib/theme'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { pushTokenChanged, themeChanged } from '../store/preferencesSlice'
import { font, radius, space } from '../theme'

const TYPES: { type: NoticeType; icon: IconName }[] = [
  { type: 'confirmations', icon: 'check-circle' },
  { type: 'reminders', icon: 'clock' },
  { type: 'changes', icon: 'refresh-cw' },
  { type: 'news', icon: 'gift' },
]

/**
 * Notification and appearance settings. What to be told about lives on the account (API), so it follows the customer
 * to any phone; push on this phone and the theme are device choices kept in Redux and AsyncStorage.
 */
export default function SettingsScreen() {
  const { t, locale } = useT()
  const styles = useStyles()
  const c = useColors()
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { theme, pushToken } = useAppSelector((state) => state.preferences)
  const preferences = useNoticePreferences()
  const update = useUpdateNoticePreference()
  const [pushState, setPushState] = useState<'idle' | 'busy' | 'denied' | 'failed'>('idle')
  const supported = pushSupported()

  async function togglePush(on: boolean) {
    setPushState('busy')
    try {
      if (on) {
        const result = await enablePush(locale)
        if (result.ok) dispatch(pushTokenChanged(result.token))
        setPushState(result.ok ? 'idle' : result.reason === 'denied' ? 'denied' : 'idle')
      } else if (pushToken) {
        await disablePush(pushToken)
        dispatch(pushTokenChanged(null))
        setPushState('idle')
      }
    } catch {
      setPushState('failed')
    }
  }

  const deviceHint = !supported ? 'settings.deviceUnsupported' : pushState === 'denied' ? 'settings.deviceDenied' : pushToken ? 'settings.deviceHint' : 'settings.deviceAsk'

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <ScreenHeader title={t('settings.title')} subtitle={t('settings.subtitle')} onBack={() => router.back()} />

        <Card style={[styles.row, { alignItems: 'flex-start' }]}>
          <View style={[tile.base, { backgroundColor: c.accentSoft }]}>
            <Icon name="smartphone" size={20} color={c.accentText} />
          </View>
          <View style={{ flex: 1 }}>
            <T variant="subheading">{t('settings.device')}</T>
            <T variant="small" style={{ marginTop: 2 }}>
              {t(deviceHint)}
            </T>
          </View>
          <Switch
            accessibilityLabel={t('settings.device')}
            value={Boolean(pushToken)}
            disabled={!supported || pushState === 'busy'}
            onValueChange={(on) => void togglePush(on)}
            trackColor={{ false: c.border, true: c.primary }}
            thumbColor={c.white}
          />
        </Card>
        {pushState === 'failed' || update.isError ? (
          <View style={{ marginTop: space.md }}>
            <Banner>{t('settings.saveError')}</Banner>
          </View>
        ) : null}

        <View style={[styles.row, { justifyContent: 'space-between', marginTop: space.xl, marginBottom: space.sm }]}>
          <T variant="subheading">{t('settings.types')}</T>
        </View>
        {preferences.isPending ? (
          <Loading />
        ) : preferences.isError ? (
          <ErrorState error={preferences.error} onRetry={() => void preferences.refetch()} />
        ) : (
          <Card style={{ paddingVertical: space.xs }}>
            {TYPES.map(({ type, icon }, index) => (
              <View key={type} style={[{ paddingVertical: space.md, gap: space.sm }, index > 0 && { borderTopWidth: 1, borderTopColor: c.border }]}>
                <View style={styles.row}>
                  <Icon name={icon} size={18} color={c.primary} />
                  <View style={{ flex: 1 }}>
                    <T variant="label">{t(`settings.type.${type}` as MessageKey)}</T>
                    <T variant="small">{t(`settings.type.${type}Hint` as MessageKey)}</T>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: space.sm, paddingLeft: 30 }}>
                  {(['push', 'in_app'] as NoticeChannel[]).map((channel) => (
                    <ChannelChip
                      key={channel}
                      label={t(channel === 'push' ? 'settings.push' : 'settings.inApp')}
                      on={preferences.data[type][channel]}
                      onPress={() => update.mutate({ type, channel, value: !preferences.data[type][channel] })}
                    />
                  ))}
                </View>
              </View>
            ))}
          </Card>
        )}

        <T variant="subheading" style={{ marginTop: space.xl, marginBottom: space.sm }}>
          {t('settings.appearance')}
        </T>
        <Segmented<ThemePreference>
          value={theme}
          onChange={(next) => dispatch(themeChanged(next))}
          options={[
            { value: 'system', label: t('settings.theme.system') },
            { value: 'light', label: t('settings.theme.light') },
            { value: 'dark', label: t('settings.theme.dark') },
          ]}
        />
      </ScrollView>
    </SafeAreaView>
  )
}

const tile = StyleSheet.create({
  base: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
})

/** A toggle chip with a word and a check, so the state never depends on colour alone. */
function ChannelChip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const c = useColors()
  const local = useChip()
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [local.chip, on ? local.on : local.off, pressed && { opacity: 0.7 }]}
    >
      <Icon name={on ? 'check' : 'x'} size={14} color={on ? c.primary : c.faint} />
      <T style={[local.text, { color: on ? c.primary : c.muted }]}>{label}</T>
    </Pressable>
  )
}

const useChip = makeStyles((c) =>
  StyleSheet.create({
    chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1 },
    on: { backgroundColor: c.primarySoft, borderColor: c.primarySoft },
    off: { backgroundColor: 'transparent', borderColor: c.border },
    text: { fontFamily: font.semibold, fontSize: 13 },
  }),
)
