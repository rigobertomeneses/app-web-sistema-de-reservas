import Feather from '@expo/vector-icons/Feather'
import { useState, type ComponentProps, type ReactNode } from 'react'
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ApiError } from '../api/client'
import { useT } from '../i18n'
import { errorMessage } from '../lib/errors'
import { makeStyles, useColors } from '../lib/theme'
import { font, radius, space, type Palette } from '../theme'

export type IconName = ComponentProps<typeof Feather>['name']

export function Icon({ name, size = 20, color }: { name: IconName; size?: number; color?: string }) {
  const c = useColors()
  return <Feather name={name} size={size} color={color ?? c.ink} />
}

type Variant = 'title' | 'heading' | 'subheading' | 'body' | 'small' | 'label' | 'overline'

/** Text in the app's typeface; `variant` picks size and weight so screens never hand-tune fonts. */
export function T({ variant = 'body', style, ...props }: TextProps & { variant?: Variant }) {
  const styles = useStyles()
  return <Text style={[styles[variant], style]} {...props} />
}

type ButtonProps = PressableProps & {
  title: string
  variant?: 'primary' | 'outline' | 'danger' | 'dangerOutline'
  icon?: IconName
  loading?: boolean
}

export function Button({ title, variant = 'primary', icon, loading, disabled, style, ...props }: ButtonProps) {
  const styles = useStyles()
  const c = useColors()
  const isDisabled = Boolean(disabled || loading)
  const fg = variant === 'primary' ? c.onPrimary : variant === 'danger' ? c.white : variant === 'dangerOutline' ? c.danger : c.primary
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: Boolean(loading) }}
      disabled={isDisabled}
      style={(state) => [
        styles.button,
        styles[`button_${variant}`],
        (state.pressed || isDisabled) && { opacity: 0.6 },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={18} color={fg} /> : null}
          <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  )
}

type FieldProps = TextInputProps & { label: string; icon: IconName; error?: string }

/** Labelled input with a leading icon. Passwords get a show and hide toggle. */
export function Field({ label, icon, error, secureTextEntry, ...props }: FieldProps) {
  const { t } = useT()
  const styles = useStyles()
  const c = useColors()
  const [hidden, setHidden] = useState(Boolean(secureTextEntry))
  const [focused, setFocused] = useState(false)
  return (
    <View style={{ marginBottom: space.lg }}>
      <T variant="label" style={{ marginBottom: space.sm }}>
        {label}
      </T>
      <View
        style={[
          styles.input,
          focused && { borderColor: c.primary, borderWidth: 1.5 },
          error ? { borderColor: c.danger } : null,
        ]}
      >
        <Icon name={icon} size={18} color={c.muted} />
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={c.faint}
          secureTextEntry={hidden}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.inputText}
          {...props}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(hidden ? 'auth.showPassword' : 'auth.hidePassword')}
            hitSlop={12}
            onPress={() => setHidden(!hidden)}
          >
            <Icon name={hidden ? 'eye' : 'eye-off'} size={18} color={c.muted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <T style={styles.fieldError}>{error}</T> : null}
    </View>
  )
}

export function Card({ children, style, onPress, accessibilityLabel }: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  onPress?: () => void
  accessibilityLabel?: string
}) {
  const styles = useStyles()
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.85 }]}
    >
      {children}
    </Pressable>
  )
}

export function Avatar({ label, size = 48, tone = 'accent' }: { label: string; size?: number; tone?: 'accent' | 'primary' | 'soft' }) {
  const c = useColors()
  const bg = tone === 'accent' ? c.accent : tone === 'primary' ? c.primary : c.primarySoft
  const fg = tone === 'primary' ? c.onPrimary : tone === 'soft' ? c.primary : '#1C2421'
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: font.bold, color: fg, fontSize: size * 0.36 }}>{label}</Text>
    </View>
  )
}

/** Two-way switch used for tabs inside a screen and for the language. */
export function Segmented<V extends string>({ options, value, onChange, compact }: {
  options: { value: V; label: string }[]
  value: V
  onChange: (value: V) => void
  compact?: boolean
}) {
  const styles = useStyles()
  const c = useColors()
  return (
    <View style={[styles.segmented, compact && { padding: 3 }]} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            hitSlop={compact ? 6 : 0}
            onPress={() => onChange(option.value)}
            style={[
              styles.segment,
              compact && { paddingHorizontal: 14, minHeight: 38, flex: 0 },
              selected && (compact ? { backgroundColor: c.primary } : styles.segmentSelected),
            ]}
          >
            <Text style={[styles.segmentText, selected && { color: compact ? c.onPrimary : c.ink }]}>{option.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function Banner({ children, tone = 'danger' }: { children: ReactNode; tone?: 'danger' | 'info' }) {
  const styles = useStyles()
  const c = useColors()
  const danger = tone === 'danger'
  return (
    <View accessibilityRole="alert" style={[styles.banner, !danger && { backgroundColor: c.primarySoft, borderColor: c.primarySoft }]}>
      <Icon name={danger ? 'alert-circle' : 'info'} size={18} color={danger ? c.danger : c.primary} />
      <T style={{ flex: 1, color: danger ? c.danger : c.primary }}>{children}</T>
    </View>
  )
}

/** Screen title with a round back button, as in the sketches. */
export function ScreenHeader({ title, subtitle, onBack }: { title: string; subtitle?: string; onBack?: () => void }) {
  const { t } = useT()
  const styles = useStyles()
  return (
    <View style={styles.header}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel={t('book.back')} onPress={onBack} style={styles.back}>
          <Icon name="chevron-left" size={22} />
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
        <T variant="heading" accessibilityRole="header">
          {title}
        </T>
        {subtitle ? <T variant="small">{subtitle}</T> : null}
      </View>
    </View>
  )
}

/** Bottom sheet over a dimmed screen. Tapping outside closes it. */
export function Sheet({ visible, onClose, children }: { visible: boolean; onClose: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets()
  const { t } = useT()
  const styles = useStyles()
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.scrim} onPress={onClose} accessibilityRole="button" accessibilityLabel={t('state.close')} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.xl }]}>
        <View style={styles.grabber} />
        {children}
      </View>
    </Modal>
  )
}

export function Loading() {
  const { t } = useT()
  const styles = useStyles()
  const c = useColors()
  return (
    <View style={styles.center}>
      <ActivityIndicator color={c.primary} size="large" accessibilityLabel={t('state.loading')} />
    </View>
  )
}

export function Empty({ icon, message, action }: { icon: IconName; message: string; action?: ReactNode }) {
  const styles = useStyles()
  const c = useColors()
  return (
    <View style={styles.center}>
      <View style={styles.emptyIcon}>
        <Icon name={icon} size={26} color={c.primary} />
      </View>
      <T style={{ color: c.muted, textAlign: 'center', marginBottom: space.lg }}>{message}</T>
      {action}
    </View>
  )
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t, locale } = useT()
  const styles = useStyles()
  // Retrying only helps when the server or the network failed; a 4xx answer will not change.
  const retryable = !(error instanceof ApiError && error.status < 500)
  return (
    <View style={styles.center}>
      <Banner>{errorMessage(error, locale)}</Banner>
      {onRetry && retryable ? <Button title={t('state.retry')} variant="outline" icon="refresh-cw" onPress={onRetry} /> : null}
    </View>
  )
}

/** The kit's styles for the active palette; call inside a component: `const styles = useStyles()`. */
export const useStyles = makeStyles((c: Palette) =>
  StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.background },
  content: { padding: space.xl, paddingBottom: space.xxl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },

  title: { fontFamily: font.extrabold, fontSize: 30, color: c.ink, letterSpacing: -0.5 },
  heading: { fontFamily: font.bold, fontSize: 22, color: c.ink, letterSpacing: -0.3 },
  subheading: { fontFamily: font.bold, fontSize: 17, color: c.ink },
  body: { fontFamily: font.regular, fontSize: 15, color: c.ink, lineHeight: 21 },
  small: { fontFamily: font.regular, fontSize: 13, color: c.muted, lineHeight: 18 },
  label: { fontFamily: font.semibold, fontSize: 14, color: c.ink },
  overline: { fontFamily: font.bold, fontSize: 12, color: c.accent, letterSpacing: 1.2, textTransform: 'uppercase' },

  button: {
    minHeight: 54,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.xl,
  },
  button_primary: { backgroundColor: c.primary },
  button_danger: { backgroundColor: c.danger },
  button_outline: { backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.primary },
  button_dangerOutline: { backgroundColor: c.surface, borderWidth: 1.5, borderColor: c.dangerBorder },
  buttonText: { fontFamily: font.bold, fontSize: 16 },

  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 54,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    backgroundColor: c.surface,
  },
  inputText: { flex: 1, fontFamily: font.regular, fontSize: 16, color: c.ink, paddingVertical: space.md },
  fieldError: { color: c.danger, marginTop: space.xs, fontSize: 13 },

  card: {
    backgroundColor: c.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: c.cardBorder,
    padding: space.lg,
  },

  segmented: { flexDirection: 'row', backgroundColor: c.sunken, borderRadius: radius.md, padding: 4, gap: 4 },
  segment: { flex: 1, minHeight: 42, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  segmentSelected: {
    backgroundColor: c.surface,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  segmentText: { fontFamily: font.semibold, fontSize: 14, color: c.muted },

  banner: {
    flexDirection: 'row',
    gap: space.sm,
    alignItems: 'flex-start',
    backgroundColor: c.dangerSoft,
    borderColor: c.dangerBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.md,
    marginBottom: space.lg,
    alignSelf: 'stretch',
  },

  header: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.xl },
  back: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  scrim: { flex: 1, backgroundColor: c.scrim },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space.xl,
    paddingTop: space.md,
  },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.border, marginBottom: space.xl },

  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: c.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.lg,
  },
}))
