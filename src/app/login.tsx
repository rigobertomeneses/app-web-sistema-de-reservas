import { Link } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ApiError } from '../api/client'
import { useSession } from '../auth/useSession'
import { Banner, Button, Field, colors, spacing, styles } from '../components/ui'
import { errorMessage } from '../lib/errors'

export default function LoginScreen() {
  const { login } = useSession()
  const [form, setForm] = useState({ tenant: '', email: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)
  const fieldError = (field: string) => (error instanceof ApiError ? error.firstError(field) : undefined)

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await login(form.tenant.trim(), form.email.trim(), form.password)
    } catch (caught) {
      setError(caught)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={[styles.content, { flexGrow: 1, justifyContent: 'center' }]} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { textAlign: 'center' }]}>Book your next visit</Text>
          {error !== null && !fieldError('email') ? <Banner>{errorMessage(error)}</Banner> : null}
          <Field label="Business" value={form.tenant} onChangeText={(tenant) => setForm({ ...form, tenant })} autoCapitalize="none" autoCorrect={false} />
          <Field
            label="Email"
            value={form.email}
            onChangeText={(email) => setForm({ ...form, email })}
            error={fieldError('email')}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
          />
          <Field
            label="Password"
            value={form.password}
            onChangeText={(password) => setForm({ ...form, password })}
            error={fieldError('password')}
            secureTextEntry
            autoComplete="password"
          />
          <Button title="Sign in" onPress={submit} loading={submitting} />
          <Link href="/register" style={{ color: colors.primary, textAlign: 'center', marginTop: spacing.lg, padding: spacing.sm }}>
            Create an account
          </Link>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
