import { useRouter } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, ScrollView, View } from 'react-native'
import { useSession } from '../../auth/useSession'
import { HeroHeader } from '../../components/HeroHeader'
import { LanguageToggle } from '../../components/LanguageToggle'
import { Avatar, Button, Card, Icon, T, useStyles, type IconName } from '../../components/ui'
import { useT } from '../../i18n'
import { initials } from '../../lib/format'
import { space } from '../../theme'
import { useColors } from '../../lib/theme'

export default function ProfileScreen() {
  const styles = useStyles()
  const c = useColors()
  const { t } = useT()
  const { user, business, logout } = useSession()
  const router = useRouter()

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxl }}>
        <HeroHeader eyebrow={t('profile.subtitle')} title={t('profile.title')} overlap={44} />
        <View style={{ paddingHorizontal: space.xl }}>
        <Card style={[styles.row, { marginTop: -44, elevation: 6, shadowColor: c.primary, shadowOpacity: 0.14, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }]}>
          <Avatar label={initials(user?.name ?? '')} size={60} />
          <View style={{ flex: 1 }}>
            <T variant="subheading">{user?.name}</T>
            <T variant="small">
              {user?.email} · {t('profile.customer')}
            </T>
          </View>
        </Card>

        <Card style={{ marginTop: space.lg, paddingVertical: space.xs }}>
          <Row icon="home" label={t('profile.business')}>
            <T style={{ color: c.muted }}>{business?.name}</T>
          </Row>
          <Row icon="bell" label={t('profile.settings')} divider onPress={() => router.push('/settings')}>
            <Icon name="chevron-right" size={20} color={c.faint} />
          </Row>
          <Row icon="globe" label={t('profile.language')} divider>
            <LanguageToggle />
          </Row>
          <Row icon="shield" label={t('profile.secure')} divider>
            <T variant="small">{t('profile.secureValue')}</T>
          </Row>
        </Card>

        <Button title={t('profile.signOut')} variant="dangerOutline" icon="log-out" onPress={() => void logout()} style={{ marginTop: space.xl }} />
        </View>
      </ScrollView>
    </View>
  )
}

function Row({ icon, label, divider, onPress, children }: {
  icon: IconName
  label: string
  divider?: boolean
  onPress?: () => void
  children: ReactNode
}) {
  const styles = useStyles()
  const c = useColors()
  const content = (
    <>
      <Icon name={icon} size={20} color={c.primary} />
      <T style={{ flex: 1 }}>{label}</T>
      {children}
    </>
  )
  const style = [styles.row, { minHeight: 60 }, divider && { borderTopWidth: 1, borderTopColor: c.border }]
  if (!onPress) return <View style={style}>{content}</View>
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [style, pressed && { opacity: 0.7 }]}>
      {content}
    </Pressable>
  )
}
