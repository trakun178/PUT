'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { initI18n, getI18n, type SupportedLocale } from '@put/i18n';

// localStorage-адаптер для сохранения выбора языка между сессиями (TЗ §7)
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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initI18n(storageAdapter).then(() => setReady(true));
  }, []);

  if (!ready) return null; // показываем пустой экран до инициализации (лучше чем мигрирующий текст)

  // Приведение типа необходимо, потому что getI18n() возвращает базовый i18next.Instances,
  // а react-i18next ожидает расширенный интерфейс с hydrate/once. Runtime-совместимость полная.
  return <I18nextProvider i18n={getI18n() as any}>{children}</I18nextProvider>;
}
