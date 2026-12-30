import ruCommon from './locales/ru/common.json';
import ruHome from './locales/ru/home.json';
import ruBible from './locales/ru/bible.json';
import ruPrayer from './locales/ru/prayer.json';
import ruProfile from './locales/ru/profile.json';
import ruAuth from './locales/ru/auth.json';
import ruChurches from './locales/ru/churches.json';
import enCommon from './locales/en/common.json';
import enHome from './locales/en/home.json';
import enBible from './locales/en/bible.json';
import enPrayer from './locales/en/prayer.json';
import enProfile from './locales/en/profile.json';
import enAuth from './locales/en/auth.json';
import enChurches from './locales/en/churches.json';

export const SUPPORTED_LOCALES = ['ru', 'en'] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: SupportedLocale = 'ru';
export const FALLBACK_LOCALE: SupportedLocale = 'ru';

export const NAMESPACES = [
  'common',
  'home',
  'bible',
  'prayer',
  'profile',
  'auth',
  'churches',
] as const;
export type Namespace = (typeof NAMESPACES)[number];

export const resources = {
  ru: {
    common: ruCommon,
    home: ruHome,
    bible: ruBible,
    prayer: ruPrayer,
    profile: ruProfile,
    auth: ruAuth,
    churches: ruChurches,
  },
  en: {
    common: enCommon,
    home: enHome,
    bible: enBible,
    prayer: enPrayer,
    profile: enProfile,
    auth: enAuth,
    churches: enChurches,
  },
} as const;
