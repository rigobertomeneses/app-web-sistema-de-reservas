import { Pressable, View } from 'react-native'
import { useServices } from '../api/queries'
import { useT } from '../i18n'
import { formatMoney, serviceIcon } from '../lib/format'
import { useColors } from '../lib/theme'
import { radius, space } from '../theme'
import { ErrorState, Icon, Loading, Sheet, T, useStyles } from './ui'

/** Bottom sheet opened by the Book tab: pick a service, then the booking screen asks for staff, day and time. */
export function ServicePicker({ visible, onClose, onPick }: { visible: boolean; onClose: () => void; onPick: (id: number) => void }) {
  const { t, locale } = useT()
  const styles = useStyles()
  const c = useColors()
  const services = useServices()
  return (
    <Sheet visible={visible} onClose={onClose}>
      <T variant="heading">{t('book.pickService')}</T>
      <T variant="small" style={{ marginTop: 2, marginBottom: space.lg }}>
        {t('book.pickServiceHint')}
      </T>
      {services.isPending ? (
        <Loading />
      ) : services.isError ? (
        <ErrorState error={services.error} onRetry={() => void services.refetch()} />
      ) : (
        <View style={{ gap: space.sm }}>
          {services.data.map((service, index) => (
            <Pressable
              key={service.id}
              accessibilityRole="button"
              accessibilityLabel={service.name}
              onPress={() => onPick(service.id)}
              style={({ pressed }) => [
                styles.row,
                { padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.cardBorder, minHeight: 64 },
                pressed && { backgroundColor: c.sunken },
              ]}
            >
              <View
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: radius.sm,
                  backgroundColor: index % 2 ? c.accentSoft : c.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={serviceIcon(service.name)} size={20} color={index % 2 ? c.accentText : c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <T variant="label">{service.name}</T>
                <T variant="small">
                  {service.duration_minutes} min · {formatMoney(service.price_cents, locale)}
                </T>
              </View>
              <Icon name="chevron-right" size={20} color={c.faint} />
            </Pressable>
          ))}
        </View>
      )}
    </Sheet>
  )
}
