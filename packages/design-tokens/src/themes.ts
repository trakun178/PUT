import { palette, radii, shadows, spacing } from './tokens.js';

/**
 * Семантическая карта: компонент запрашивает «background», а не конкретный hex.
 * Это позволяет менять тему без правки экранов (ТЗ §6 «светлая и тёмная темы»).
 */
export interface SemanticTheme {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  textSecondary: string;
  textInverse: string;
  primary: string;
  primaryText: string;
  accent: string;
  accentText: string;
  success: string;
  danger: string;
  link: string;
  shadowSm: string;
  shadowMd: string;
  radiusCard: number;
  radiusButton: number;
  spaceMd: number;
  spaceLg: number;
}

export const lightTheme: SemanticTheme = {
  background: '#EDF0F3', // фон темнее карточек — карточки читаются как отдельные поверхности
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  border: '#D3DAE0', // граница заметна, но не кричит
  text: '#16202B', // текст чётче (контраст > 12:1)
  textSecondary: '#55616E', // вторичный текст темнее прежнего (AA на белом)
  textInverse: '#FFFFFF',
  primary: palette.bluePrimary,
  primaryText: '#FFFFFF',
  accent: palette.goldAccent,
  accentText: palette.blueDeep,
  success: palette.success,
  danger: palette.danger,
  link: palette.bluePrimary,
  shadowSm: '0 1px 3px rgba(16, 42, 67, 0.10)',
  shadowMd: '0 6px 18px rgba(16, 42, 67, 0.14)',
  radiusCard: radii.card,
  radiusButton: radii.button,
  spaceMd: spacing.md,
  spaceLg: spacing.lg,
};

export const darkTheme: SemanticTheme = {
  background: palette.blueDeep,
  surface: palette.surfaceDarkAlt,
  surfaceRaised: '#1B3A5C',
  border: '#24466B',
  text: palette.textOnDark,
  textSecondary: palette.textMutedOnDark,
  textInverse: palette.blueDeep,
  primary: palette.infoBlueLight,
  primaryText: palette.blueDeep,
  accent: palette.goldAccent,
  accentText: palette.blueDeep,
  success: '#3DA377',
  danger: '#E06B6B',
  link: palette.infoBlueLight,
  shadowSm: '0 1px 2px rgba(0, 0, 0, 0.4)',
  shadowMd: '0 4px 12px rgba(0, 0, 0, 0.5)',
  radiusCard: radii.card,
  radiusButton: radii.button,
  spaceMd: spacing.md,
  spaceLg: spacing.lg,
};

export const themes = { light: lightTheme, dark: darkTheme } as const;
export type ThemeName = keyof typeof themes;
