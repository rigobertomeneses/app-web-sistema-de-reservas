import { Link } from 'expo-router'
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

export default function LoginScreen() {
  const c = useColors()
  const { t, locale } = useT()
  const { login } = useSession()
  // Prefilled with the last business used on this device (preferences in AsyncStorage).
  const lastBusiness = useAppSelector((state) => state.preferences.lastBusiness)
  const [form, setForm] = useState({ tenant: lastBusiness, email: '', password: '' })
  const { submit, submitting, error, fieldError } = useSubmit(() => login(form.tenant, form.email.trim(), form.password))

  return (
    <AuthShell title={t('appName')} subtitle={t('tagline')}>
      {error !== null && !fieldError('email') && !fieldError('password') ? <Banner>{errorMessage(error, locale)}</Banner> : null}
      <Field
        label={t('auth.business')}
        icon="home"
        placeholder={t('auth.businessHint')}
        value={form.tenant}
        onChangeText={(tenant) => setForm({ ...form, tenant })}
        autoCapitalize="none"
        autoCorrect={false}
        // Not a username: keep password managers from saving it as one.
        autoComplete="off"
        importantForAutofill="no"
      />
      <Field
        label={t('auth.email')}
        icon="mail"
        placeholder="nombre@example.com"
        value={form.email}
        onChangeText={(email) => setForm({ ...form, email })}
        error={fieldError('email')}
        autoCapitalize="none"
        keyboardType="email-address"
        // The account id for password managers: the business field above is not.
        autoComplete="username"
      />
      <Field
        label={t('auth.password')}
        icon="lock"
        value={form.password}
        onChangeText={(password) => setForm({ ...form, password })}
        error={fieldError('password')}
        secureTextEntry
        autoComplete="password"
        onSubmitEditing={submit}
      />
      <Button title={t('auth.signIn')} onPress={submit} loading={submitting} style={{ marginTop: space.sm }} />
      <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: space.xl, gap: 4 }}>
        <T style={{ color: c.muted }}>{t('auth.noAccount')}</T>
        <Link href="/register" asChild>
          <Pressable accessibilityRole="link" hitSlop={10}>
            <T style={{ color: c.primary, fontFamily: font.bold }}>{t('auth.createAccount')}</T>
          </Pressable>
        </Link>
      </View>
    </AuthShell>
  )
}
