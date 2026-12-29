import i18next, { type i18n as I18nInstance } from 'i18next';
import {
  SUPPORTED_LOCALES,
  DEFAULT_LOCALE,
  FALLBACK_LOCALE,
  NAMESPACES,
  resources,
  type SupportedLocale,
  type Namespace,
} from './config.js';

export { SUPPORTED_LOCALES, DEFAULT_LOCALE, FALLBACK_LOCALE, NAMESPACES, resources };
export type { SupportedLocale, Namespace };

export interface StorageAdapter {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

export const STORAGE_KEY = 'put.locale';

let instance: I18nInstance | null = null;

/**
 * Синхронное создание экземпляра i18next (initImmediate: false).
 * Ресурсы вшиты в бандл, бэкенда нет — поэтому переводы доступны
 * сразу, включая серверный рендер (TЗ §7).
 */
export function createI18nSync(): I18nInstance {
  if (instance) return instance;
  instance = i18next.createInstance();
  instance.init({
    lng: DEFAULT_LOCALE,
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    ns: [...NAMESPACES],
    defaultNS: 'common',
    resources,
    interpolation: { escapeValue: false },
    initImmediate: false,
    parseMissingKeyHandler: (key) => `[missing:${key}]`,
  });
  return instance;
}

/** Асинхронная инициализация с подтягиванием сохранённого языка (клиент). */
export async function initI18n(storage?: StorageAdapter): Promise<I18nInstance> {
  const i18n = createI18nSync();
  if (storage) {
    const saved = await storage.getItem(STORAGE_KEY);
    if (
      saved &&
      (SUPPORTED_LOCALES as readonly string[]).includes(saved) &&
      saved !== i18n.language
    ) {
      await i18n.changeLanguage(saved);
    }
  }
  return i18n;
}

/** Переключение языка без перезагрузки + сохранение выбора (TЗ §7). */
export async function changeLanguage(
  locale: SupportedLocale,
  storage?: StorageAdapter,
): Promise<void> {
  const i18n = createI18nSync();
  await i18n.changeLanguage(locale);
  if (storage) await storage.setItem(STORAGE_KEY, locale);
}

export function getI18n(): I18nInstance {
  return createI18nSync();
}
