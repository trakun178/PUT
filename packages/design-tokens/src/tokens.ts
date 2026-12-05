/**
 * Сырые значения палитры из ТЗ §6. Не использовать напрямую в компонентах —
 * берите семантические токены из themes.ts. Здесь только источник истины о цвете.
 */
export const palette = {
  // Основные синие (ТЗ §6)
  bluePrimary: '#173B63',
  blueDeep: '#102A43',
  // Золотой акцент — дозированно, не для длинного текста (ТЗ §6)
  goldAccent: '#D6A94E',
  // Фоны и поверхности
  bgLight: '#F7F8FA',
  white: '#FFFFFF',
  surfaceDarkAlt: '#16324F', // вторичная поверхность в тёмной теме (из референса Prayer Journal)
  // Текст
  textPrimary: '#202A35',
  textSecondary: '#687585',
  textOnDark: '#F7F8FA',
  textMutedOnDark: '#9AA7B4',
  // Семантические статусы
  success: '#287A58',
  danger: '#B54747',
  infoBlueLight: '#7FA6D9', // ссылки/акценты на тёмном фоне с достаточным контрастом
} as const;

export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radii = {
  none: 0,
  sm: 8,
  card: 12, // карточки с радиусом 12–16 px (ТЗ §6)
  cardLarge: 16,
  button: 12,
  pill: 999,
} as const;

/** Минимальные размеры touch-target по ТЗ §6: кнопки не менее 44–48 px. */
export const touchTargets = {
  min: 44,
  comfortable: 48,
} as const;

export const shadows = {
  none: 'none',
  sm: '0 1px 2px rgba(16, 42, 67, 0.06)',
  md: '0 4px 12px rgba(16, 42, 67, 0.08)',
  lg: '0 8px 24px rgba(16, 42, 67, 0.12)',
} as const;
