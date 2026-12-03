export const colors = {
  primary: '#173B63',
  primaryDeep: '#102A43',
  accentGold: '#D6A94E',
  backgroundLight: '#F7F8FA',
  surface: '#FFFFFF',
  textPrimary: '#202A35',
  textSecondary: '#687585',
  success: '#287A58',
  danger: '#B54747',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const radii = { card: 12, cardLarge: 16, button: 12, pill: 999 } as const;

export const typography = {
  fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
  fontSizeBase: 16,
  scriptureLineHeight: 1.7,
} as const;

export const themes = {
  light: {
    background: colors.backgroundLight,
    surface: colors.surface,
    text: colors.textPrimary,
    textSecondary: colors.textSecondary,
    primary: colors.primary,
    accent: colors.accentGold,
  },
  dark: {
    background: colors.primaryDeep,
    surface: '#16324F',
    text: colors.backgroundLight,
    textSecondary: '#9AA7B4',
    primary: '#7FA6D9',
    accent: colors.accentGold,
  },
} as const;

export type ThemeName = keyof typeof themes;
