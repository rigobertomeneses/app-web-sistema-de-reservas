import { useState } from 'react'
import { ScrollView } from 'react-native'
import { ApiError } from '../api/client'
import { useSession } from '../auth/useSession'
import { Banner, Button, Field, styles } from '../components/ui'
import { errorMessage } from '../lib/errors'

export default function RegisterScreen() {
  const { register } = useSession()
  const [form, setForm] = useState({ tenant: '', name: '', email: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)
  const fieldError = (field: string) => (error instanceof ApiError ? error.firstError(field) : undefined)
  const hasFieldErrors = error instanceof ApiError && Object.keys(error.fieldErrors).length > 0

  async function submit() {
    setSubmitting(true)
    setError(null)
    try {
      await register(form.tenant.trim(), form.name.trim(), form.email.trim(), form.password)
    } catch (caught) {
      setError(caught)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {error !== null && !hasFieldErrors ? <Banner>{errorMessage(error)}</Banner> : null}
      <Field label="Business" value={form.tenant} onChangeText={(tenant) => setForm({ ...form, tenant })} autoCapitalize="none" autoCorrect={false} />
      <Field label="Name" value={form.name} onChangeText={(name) => setForm({ ...form, name })} error={fieldError('name')} autoComplete="name" />
      <Field
        label="Email"
        value={form.email}
        onChangeText={(email) => setForm({ ...form, email })}
        error={fieldError('email')}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <Field
        label="Password"
        value={form.password}
        onChangeText={(password) => setForm({ ...form, password })}
        error={fieldError('password')}
        secureTextEntry
      />
      <Button title="Create account" onPress={submit} loading={submitting} />
    </ScrollView>
  )
}
