import { cloneElement, useEffect, useId, useRef } from 'react'
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactElement,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react'
import { Link } from 'react-router'
import { AlertCircle, ChevronDown, Inbox, Loader2, type LucideIcon } from 'lucide-react'
import { ApiError } from '../api/client'
import { useT } from '../i18n'
import { errorMessage } from '../lib/errors'
import { initials } from '../lib/format'
import { HeroRings } from './HeroRings'

/**
 * Top bar of every page: eyebrow, title and the page's actions. `hero` is the app's green header ("Today" only): the
 * page body then overlaps it with `PageBody overlap`, like the next-visit card on the app's home.
 */
export function PageHeader({ eyebrow, title, actions, hero = false }: { eyebrow?: ReactNode; title: ReactNode; actions?: ReactNode; hero?: boolean }) {
  if (hero) {
    return (
      <header className="relative flex flex-wrap items-start justify-between gap-4 overflow-hidden rounded-b-[28px] bg-linear-135 from-hero-from via-hero-via to-hero-to px-8 pt-7 pb-20 text-white">
        <HeroRings />
        <div className="relative min-w-0">
          {eyebrow && <p className="text-[15px] text-white/85">{eyebrow}</p>}
          <h1 className="mt-1 truncate text-[30px] font-extrabold tracking-tight">{title}</h1>
        </div>
        {actions && <div className="relative flex flex-wrap items-center gap-3">{actions}</div>}
      </header>
    )
  }
  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-card-line bg-surface px-8 py-4">
      <div className="min-w-0">
        {eyebrow && <p className="text-sm text-muted">{eyebrow}</p>}
        <h1 className="truncate text-2xl font-extrabold tracking-tight">{title}</h1>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  )
}

export function PageBody({ children, overlap = false }: { children: ReactNode; overlap?: boolean }) {
  return <div className={`relative px-8 ${overlap ? '-mt-14 pb-7' : 'py-7'}`}>{children}</div>
}

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'onHero'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-dark',
  secondary: 'border border-line bg-surface text-ink hover:bg-canvas',
  danger: 'bg-danger-fill text-white hover:brightness-95',
  ghost: 'text-muted hover:bg-canvas hover:text-ink',
  onHero: 'bg-hero-button text-hero-via hover:bg-hero-button/90',
}

const buttonBase =
  'inline-flex h-11 items-center justify-center gap-2 rounded-[14px] px-4 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; icon?: LucideIcon; loading?: boolean }

export function Button({ variant = 'primary', icon: Icon, loading, className = '', children, disabled, ...props }: ButtonProps) {
  return (
    <button className={`${buttonBase} ${variants[variant]} ${className}`} disabled={disabled || loading} {...props}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon && <Icon className="size-4" aria-hidden />}
      {children}
    </button>
  )
}

export function ButtonLink({ to, icon: Icon, variant = 'primary', children }: { to: string; icon?: LucideIcon; variant?: Variant; children: ReactNode }) {
  return (
    <Link to={to} className={`${buttonBase} ${variants[variant]}`}>
      {Icon && <Icon className="size-4" aria-hidden />}
      {children}
    </Link>
  )
}

/**
 * Label + control + error. The label points at the control by id (not by wrapping it), so the control's
 * accessible name is exactly the label: a wrapped <select> would also read out its options.
 */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: ReactNode
  hint?: ReactNode
  error?: string
  children: ReactElement<{ id?: string }>
}) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold">
        {label} {hint && <span className="font-normal text-muted">{hint}</span>}
      </label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
      } as Record<string, unknown>)}
      {error && (
        <span id={errorId} className="mt-1.5 block text-sm text-danger">
          {error}
        </span>
      )}
    </div>
  )
}

const control =
  'h-12 w-full rounded-[14px] border border-line bg-surface px-4 text-[15px] placeholder:text-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 aria-[invalid=true]:border-danger disabled:bg-canvas disabled:text-muted'

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${control} ${className}`} {...props} />
}

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={`${control} appearance-none pr-10 ${className}`} {...props} />
      <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  )
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${control} h-auto min-h-24 py-3`} {...props} />
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-[18px] border border-card-line bg-surface shadow-[0_6px_18px_rgba(15,92,77,0.06)] dark:shadow-none ${className}`}>{children}</section>
}

const avatarTones = ['bg-primary text-on-primary', 'bg-accent text-on-accent', 'bg-primary-soft text-link', 'bg-accent-soft text-accent-text']

/** Initials in a circle; the tone is stable per name so the same person keeps the same color. */
export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const tone = avatarTones[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % avatarTones.length]
  const box = size === 'sm' ? 'size-8 text-xs' : 'size-10 text-sm'
  return (
    <span aria-hidden className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${box} ${tone}`}>
      {initials(name)}
    </span>
  )
}

/** Pill tabs: status tabs on Bookings, type tabs on the audit log. */
export function Pills<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { value: T; label: ReactNode; icon?: LucideIcon }[]
  onChange: (value: T) => void
}) {
  return (
    <div role="tablist" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(({ value: option, label: text, icon: Icon }) => {
        const active = option === value
        return (
          <button
            key={option}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option)}
            className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${
              active ? 'border-primary bg-primary text-on-primary' : 'border-line bg-surface text-ink hover:border-faint'
            }`}
          >
            {Icon && <Icon className="size-4" aria-hidden />}
            {text}
          </button>
        )
      })}
    </div>
  )
}

export function Loading() {
  const { t } = useT()
  return (
    <p role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {t('state.loading')}
    </p>
  )
}

export function Empty({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line bg-surface py-14 text-center">
      <Inbox className="mb-3 size-8 text-faint" aria-hidden />
      <p className="text-sm text-muted">{message}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t, locale } = useT()
  // Retrying only helps when the server or the network failed; a 4xx answer will not change.
  const retryable = !(error instanceof ApiError && error.status < 500)
  return (
    <div role="alert" className="rounded-2xl border border-danger/20 bg-danger-soft p-8 text-center">
      <AlertCircle className="mx-auto mb-2 size-6 text-danger" aria-hidden />
      <p className="text-sm text-danger">{errorMessage(error, locale)}</p>
      {onRetry && retryable && (
        <Button variant="secondary" className="mt-4" onClick={onRetry}>
          {t('action.retry')}
        </Button>
      )}
    </div>
  )
}

export function Alert({ title, children }: { title?: ReactNode; children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-[15px] text-danger">
      <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden />
      <p>
        {title && <strong className="font-bold">{title} </strong>}
        {children}
      </p>
    </div>
  )
}

/** Native <dialog>: focus trap, Escape and the inert background come from the browser. */
export function Dialog({ open, title, children, onClose }: { open: boolean; title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal?.()
    if (!open && dialog.open) dialog.close?.()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="dialog-title"
      className="m-auto w-full max-w-md rounded-2xl p-0 bg-surface text-ink backdrop:bg-scrim/50"
    >
      {open && (
        <div className="p-6">
          <h2 id="dialog-title" className="mb-2 text-lg font-bold">
            {title}
          </h2>
          {children}
        </div>
      )}
    </dialog>
  )
}
