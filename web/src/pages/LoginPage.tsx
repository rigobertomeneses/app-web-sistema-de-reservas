import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useSession } from '../auth/useSession'
import { Alert, Button, Card, Field, Input } from '../components/ui'
import { errorMessage, fieldError } from '../lib/errors'

export function LoginPage() {
  const { token, login } = useSession()
  const navigate = useNavigate()
  const [form, setForm] = useState({ tenant: '', email: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)

  if (token) return <Navigate to="/bookings" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(form.tenant.trim(), form.email.trim(), form.password)
      navigate('/bookings', { replace: true })
    } catch (caught) {
      setError(caught)
    } finally {
      setSubmitting(false)
    }
  }

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: event.target.value })

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-center text-2xl font-semibold text-slate-900">Bookings admin</h1>
        <Card>
          <form onSubmit={submit} className="space-y-4" noValidate>
            {error !== null && <Alert>{errorMessage(error)}</Alert>}
            <Field label="Business">
              <Input name="tenant" value={form.tenant} onChange={set('tenant')} required autoComplete="organization" />
            </Field>
            <Field label="Email" error={fieldError(error, 'email')}>
              <Input name="email" type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
            </Field>
            <Field label="Password" error={fieldError(error, 'password')}>
              <Input
                name="password"
                type="password"
                value={form.password}
                onChange={set('password')}
                required
                autoComplete="current-password"
              />
            </Field>
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
