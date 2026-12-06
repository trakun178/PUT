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

let instance: I18nInstance | null = null;

/**
 * Инициализация i18next. Вызывается один раз при старте приложения.
 * storageAdapter — объект с get/set/remove (localStorage на web,
 * AsyncStorage/MMKV на mobile), чтобы выбор языка сохранялся после перезапуска (TЗ §7).
 */
export interface StorageAdapter {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
  removeItem(key: string): void | Promise<void>;
}

const STORAGE_KEY = 'put.locale';

export async function initI18n(storage?: StorageAdapter): Promise<I18nInstance> {
  if (instance) return instance;

  let detected = DEFAULT_LOCALE;
  if (storage) {
    const saved = await storage.getItem(STORAGE_KEY);
    if (saved && (SUPPORTED_LOCALES as readonly string[]).includes(saved)) {
      detected = saved as SupportedLocale;
    }
  }

  instance = i18next.createInstance();
  await instance.init({
    lng: detected,
    fallbackLng: FALLBACK_LOCALE,
    supportedLngs: [...SUPPORTED_LOCALES],
    ns: [...NAMESPACES],
    defaultNS: 'common',
    resources,
    interpolation: { escapeValue: false },
    // Строгий режим: отсутствующие ключи видны в консоли разработки (TЗ §7 «отсутствующие ключи выявляются проверкой»)
    parseMissingKeyHandler: (key) => `[missing:${key}]`,
  });

  return instance;
}

/** Переключение языка без перезагрузки + сохранение выбора (TЗ §7). */
export async function changeLanguage(
  locale: SupportedLocale,
  storage?: StorageAdapter,
): Promise<void> {
  if (!instance) throw new Error('i18n is not initialized. Call initI18n() first.');
  await instance.changeLanguage(locale);
  if (storage) await storage.setItem(STORAGE_KEY, locale);
}

export function getI18n(): I18nInstance {
  if (!instance) throw new Error('i18n is not initialized. Call initI18n() first.');
  return instance;
}

export type { I18nInstance };
