// Каркас пакета. Файлы локалей ru/en (common/home/bible/prayer/profile.json)
// и i18next-конфиг подключаются на Этапе 4 (локализация, ТЗ раздел 7).
export const SUPPORTED_LOCALES = ['ru', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: SupportedLocale = 'ru';
