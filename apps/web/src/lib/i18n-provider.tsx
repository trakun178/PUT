'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { createI18nSync, initI18n } from '@put/i18n';

const storageAdapter = {
  getItem: (key: string) => (typeof window !== 'undefined' ? localStorage.getItem(key) : null),
  setItem: (key: string, value: string) => {
    if (typeof window !== 'undefined') localStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (typeof window !== 'undefined') localStorage.removeItem(key);
  },
};

export function I18nProvider({ children }: { children: ReactNode }) {
  // Экземпляр создаётся синхронно: дети рендерятся сразу, в том числе при SSR.
  const [i18n] = useState(() => createI18nSync());

  useEffect(() => {
    // После монтирования подтягиваем сохранённый язык пользователя (ТЗ §7).
    void initI18n(storageAdapter);
  }, []);

  // Приведение типа: react-i18next описывает пропс интерфейсом i18next свежей
  // мажорной версии (с методами hydrate/once), а наш пакет собран против i18next 25.
  // Рантайм-совместимость полная: используются только t/changeLanguage/on.
  return <I18nextProvider i18n={i18n as any}>{children}</I18nextProvider>;
}
