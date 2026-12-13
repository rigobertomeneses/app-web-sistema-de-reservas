/**
 * Turnia: petrol green, warm sand and apricot, in a light and a dark palette with the same keys. Screens read the
 * active one with `useColors()` or build their styles with `makeStyles()` (src/lib/theme.ts), never import a palette.
 */
const light = {
  primary: '#0F5C4D',
  primarySoft: '#E3EFEA',
  onPrimary: '#FFFFFF',
  accent: '#F2A65A',
  accentSoft: '#FCEBD9',
  accentText: '#8A4B0F',
  ink: '#1C2421',
  muted: '#6B7570',
  faint: '#A3AAA6',
  border: '#E4DFD6',
  cardBorder: '#EFEAE2',
  surface: '#FFFFFF',
  background: '#F6F3EE',
  sunken: '#EDE8E0',
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  dangerBorder: '#F3C4BF',
  scrim: 'rgba(28,36,33,0.45)',
  shadow: '#0F5C4D',
  hero: ['#13705E', '#0F5C4D', '#0B4A3E'] as readonly [string, string, string],
  /** The round Book button in the tab bar. */
  action: ['#178069', '#0B4A3E'] as readonly [string, string],
  tabBar: '#FFFFFF',
  white: '#FFFFFF',
}

export type Palette = typeof light

const dark: Palette = {
  primary: '#5CC9A7',
  primarySoft: '#16352D',
  onPrimary: '#0E1513',
  accent: '#F2A65A',
  accentSoft: '#3A2A1A',
  accentText: '#F4B67A',
  ink: '#ECF1EF',
  muted: '#A3B0AB',
  faint: '#6F7C77',
  border: '#2A3632',
  cardBorder: '#26322E',
  surface: '#17201D',
  background: '#0E1513',
  sunken: '#1E2925',
  danger: '#F4A59B',
  dangerSoft: '#3A1F1C',
  dangerBorder: '#5C2D28',
  scrim: 'rgba(0,0,0,0.6)',
  shadow: '#000000',
  hero: ['#14473C', '#103F35', '#0C2F28'],
  action: ['#6AD6B3', '#2F9A7C'],
  tabBar: '#141C19',
  white: '#FFFFFF',
}

export const palettes = { light, dark }
export type Scheme = keyof typeof palettes

/** Brand colors that do not change with the theme (splash, icon). */
export const brand = { primary: '#0F5C4D', accent: '#F2A65A', white: '#FFFFFF' }

export const font = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 }
export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 }
