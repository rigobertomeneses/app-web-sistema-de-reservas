import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { useSession } from '../auth/useSession'
import { Brand } from '../components/Brand'
import { HeroRings } from '../components/HeroRings'
import { LanguageToggle } from '../components/LanguageToggle'
import { Alert, Button, Field, Input } from '../components/ui'
import { useT } from '../i18n'
import { errorMessage, fieldError } from '../lib/errors'

export function LoginPage() {
  const { token, login } = useSession()
  const { t, locale } = useT()
  const navigate = useNavigate()
  const [form, setForm] = useState({ tenant: '', email: '', password: '' })
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)

  if (token) return <Navigate to="/today" replace />

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(form.tenant, form.email.trim(), form.password)
      navigate('/today', { replace: true })
    } catch (caught) {
      setError(caught)
    } finally {
      setSubmitting(false)
    }
  }

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [key]: event.target.value })

  const stats = [
    ['3', t('login.stat.roles')],
    ['0', t('login.stat.overlaps')],
    ['100 %', t('login.stat.audited')],
  ]

  return (
    <div className="grid min-h-screen lg:grid-cols-[43%_1fr]">
      <section className="relative hidden flex-col overflow-hidden rounded-r-[32px] bg-linear-135 from-hero-from via-hero-via to-hero-to px-16 py-16 lg:flex">
        <HeroRings />
        <div className="relative">
          <Brand onHero />
        </div>
        <div className="relative my-auto max-w-xl">
          <h1 className="text-[52px] leading-[1.1] font-extrabold tracking-tight text-white">{t('login.headline')}</h1>
          <p className="mt-6 text-lg leading-relaxed text-white/80">{t('login.pitch')}</p>
          <ul className="mt-10 grid grid-cols-3 gap-4">
            {stats.map(([value, label]) => (
              <li key={label} className="rounded-[18px] border border-white/15 bg-white/10 px-5 py-5">
                <p className="text-[28px] font-extrabold text-accent">{value}</p>
                <p className="mt-1 text-[15px] leading-snug text-white/80">{label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-[500px]">
          <h2 className="text-4xl font-extrabold tracking-tight">{t('login.title')}</h2>
          <p className="mt-2 text-lg text-muted">{t('login.subtitle')}</p>
          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            {error !== null && <Alert>{errorMessage(error, locale)}</Alert>}
            <Field label={t('login.business')}>
              <Input
                name="tenant"
                value={form.tenant}
                onChange={set('tenant')}
                placeholder={t('login.businessHint')}
                required
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
            <Field label={t('login.email')} error={fieldError(error, 'email')}>
              <Input name="email" type="email" value={form.email} onChange={set('email')} required autoComplete="username" />
            </Field>
            <Field label={t('login.password')} error={fieldError(error, 'password')}>
              <Input
                name="password"
                type="password"
                value={form.password}
                onChange={set('password')}
                required
                autoComplete="current-password"
              />
            </Field>
            <Button type="submit" className="h-14 w-full text-base" loading={submitting}>
              {submitting ? t('login.submitting') : t('login.submit')}
            </Button>
          </form>
          <div className="mt-6 flex items-center justify-between">
            <span className="text-sm text-muted">{t('login.language')}</span>
            <LanguageToggle />
          </div>
        </div>
      </section>
    </div>
  )
}
