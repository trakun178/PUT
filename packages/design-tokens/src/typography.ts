import { palette } from './tokens.js';

/** Основной шрифт интерфейса — Inter или сопоставимый sans-serif (ТЗ §6). */
export const fontFamily = {
  ui: "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  /** Отдельный удобочитаемый стиль для текста Писания (ТЗ §6). */
  scripture: "'Charis SIL', 'Gentium Plus', Georgia, 'Times New Roman', serif",
} as const;

/** Scale размеров основного текста. База мобильного UI ≈ 16 px (ТЗ §6). */
export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
} as const;

/**
 * Межстрочные интервалы. Для Писания увеличенный line-height обязателен
 * по ТЗ §6 — комфортное чтение длинных абзацев.
 */
export const lineHeight = {
  tight: 1.25,
  normal: 1.5,
  relaxed: 1.6,
  /** Чтение стихов и глав Библии — просторнее обычного UI (ТЗ §6). */
  scripture: 1.7,
} as const;

/** Настройки размера текста Библии для пользователя (ТЗ §5.8 профиль). */
export const bibleFontSizes = [14, 16, 18, 20, 22, 24] as const;
export type BibleFontSize = (typeof bibleFontSizes)[number];
export const DEFAULT_BIBLE_FONT_SIZE: BibleFontSize = 18;

export interface TypographyPreset {
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  color: string;
}

/** Готовый пресет для отображения стиха Писания в любом приложении. */
export function scriptureStyle(size: BibleFontSize = DEFAULT_BIBLE_FONT_SIZE): TypographyPreset {
  return {
    fontSize: size,
    lineHeight: lineHeight.scripture,
    fontFamily: fontFamily.scripture,
    color: palette.textPrimary, // вызывающий слой заменит на семантический токен темы
  };
}
