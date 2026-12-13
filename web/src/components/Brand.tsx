import { CalendarCheck } from 'lucide-react'
import { useT } from '../i18n'

export function Brand() {
  const { t } = useT()
  return (
    <span className="flex items-center gap-3 text-[22px]">
      <span className="flex size-10 items-center justify-center rounded-xl bg-cobalt">
        <CalendarCheck className="size-5 text-white" aria-hidden />
      </span>
      <span className="font-extrabold text-white">{t('brand.name')}</span>
      <span className="font-medium text-faint">{t('brand.product')}</span>
    </span>
  )
}
