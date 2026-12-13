import { useRouter } from 'expo-router'
import { useState } from 'react'
import { Pressable, View } from 'react-native'
import { useSession } from '../auth/useSession'
import { useAppSelector } from '../store/hooks'
import { AuthShell } from '../components/AuthShell'
import { Banner, Button, Field, T } from '../components/ui'
import { useT } from '../i18n'
import { errorMessage } from '../lib/errors'
import { useSubmit } from '../lib/useSubmit'
import { font, space } from '../theme'
import { useColors } from '../lib/theme'

export default function RegisterScreen() {
  const c = useColors()
  const { t, locale } = useT()
  const router = useRouter()
  const { register } = useSession()
  // Prefilled with the last business used on this device (preferences in AsyncStorage).
  const lastBusiness = useAppSelector((state) => state.preferences.lastBusiness)
  const [form, setForm] = useState({ tenant: lastBusiness, name: '', email: '', password: '' })
  const { submit, submitting, error, fieldError } = useSubmit(() =>
    register(form.tenant, form.name.trim(), form.email.trim(), form.password),
  )
  const hasFieldErrors = ['name', 'email', 'password'].some((field) => fieldError(field))

  return (
    <AuthShell title={t('auth.registerTitle')} subtitle={t('auth.registerSubtitle')}>
      {error !== null && !hasFieldErrors ? <Banner>{errorMessage(error, locale)}</Banner> : null}
      <Field
        label={t('auth.business')}
        icon="home"
        placeholder={t('auth.businessHint')}
        value={form.tenant}
        onChangeText={(tenant) => setForm({ ...form, tenant })}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        importantForAutofill="no"
      />
      <Field
        label={t('auth.name')}
        icon="user"
        value={form.name}
        onChangeText={(name) => setForm({ ...form, name })}
        error={fieldError('name')}
        autoComplete="name"
      />
      <Field
        label={t('auth.email')}
        icon="mail"
        value={form.email}
        onChangeText={(email) => setForm({ ...form, email })}
        error={fieldError('email')}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="username"
      />
      <Field
        label={t('auth.password')}
        icon="lock"
        value={form.password}
        onChangeText={(password) => setForm({ ...form, password })}
        error={fieldError('password')}
        secureTextEntry
        autoComplete="new-password"
      />
      <Button title={t('auth.register')} onPress={submit} loading={submitting} style={{ marginTop: space.sm }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: space.xl, gap: 4 }}>
        <T style={{ color: c.muted }}>{t('auth.haveAccount')}</T>
        <Pressable accessibilityRole="link" hitSlop={10} onPress={() => router.back()}>
          <T style={{ color: c.primary, fontFamily: font.bold }}>{t('auth.signIn')}</T>
        </Pressable>
      </View>
    </AuthShell>
  )
}
