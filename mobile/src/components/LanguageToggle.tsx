import { useT, type Locale } from '../i18n'
import { Segmented } from './ui'

export function LanguageToggle() {
  const { locale, setLocale } = useT()
  return (
    <Segmented<Locale>
      compact
      value={locale}
      onChange={setLocale}
      options={[
        { value: 'es', label: 'ES' },
        { value: 'en', label: 'EN' },
      ]}
    />
  )
}
