import { useT } from '../i18n'

/** The Turnia mark: the app's calendar with an apricot check on a white tile (saas-multitenant-mobile/assets/logo.png). */
export function BrandMark({ className = 'size-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 drop-shadow-sm ${className}`} aria-hidden>
      <rect width="64" height="64" rx="19" fill="#fff" />
      <path d="M22.4 19.2h19.2a6.4 6.4 0 0 1 6.4 6.4v2.4H16v-2.4a6.4 6.4 0 0 1 6.4-6.4z" fill="#0F5C4D" />
      <rect x="17.35" y="20.55" width="29.3" height="26.7" rx="5.4" fill="none" stroke="#0F5C4D" strokeWidth="2.7" />
      <path d="M25.6 15.6v7M38.4 15.6v7" stroke="#0F5C4D" strokeWidth="2.7" strokeLinecap="round" />
      <path d="M25.6 37.4l4.8 4.1 8.6-8.5" fill="none" stroke="#F2A65A" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/** Mark + "Turnia Negocios". `onHero` draws it on the green gradient of the sign-in page. */
export function Brand({ onHero = false }: { onHero?: boolean }) {
  const { t } = useT()
  return (
    <span className="flex items-center gap-3 text-[21px]">
      <BrandMark />
      <span>
        <span className={`font-extrabold ${onHero ? 'text-white' : 'text-ink'}`}>{t('brand.name')}</span>{' '}
        <span className={`font-semibold ${onHero ? 'text-white/75' : 'text-muted'}`}>{t('brand.product')}</span>
      </span>
    </span>
  )
}
