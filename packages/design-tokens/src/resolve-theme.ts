import { themes, type SemanticTheme, type ThemeName } from './themes.js';

/** Настройка пользователя из user_settings.theme (ТЗ §8). */
export type ThemeSetting = 'system' | 'light' | 'dark';

export interface SystemPreference {
  prefersDark: boolean;
}

/**
 * Превращает настройку + системное предпочтение в конкретную тему.
 * Используется во всех трёх приложениях одинаково — единый источник поведения.
 */
export function resolveTheme(setting: ThemeSetting, system: SystemPreference): ThemeName {
  if (setting === 'light') return 'light';
  if (setting === 'dark') return 'dark';
  return system.prefersDark ? 'dark' : 'light';
}

export function getSemanticTheme(name: ThemeName): SemanticTheme {
  return themes[name];
}
