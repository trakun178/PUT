'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  resolveTheme,
  getSemanticTheme,
  type SemanticTheme,
  type ThemeName,
  type ThemeSetting,
} from '@put/design-tokens';

interface ThemeContextValue {
  setting: ThemeSetting;
  resolved: ThemeName;
  tokens: SemanticTheme;
  setSetting: (setting: ThemeSetting) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function detectSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export interface ThemeProviderProps {
  initialSetting?: ThemeSetting;
  children: ReactNode;
}

export function ThemeProvider({ initialSetting = 'system', children }: ThemeProviderProps) {
  const [setting, setSetting] = useState<ThemeSetting>(initialSetting);
  const [prefersDark, setPrefersDark] = useState<boolean>(() => detectSystemPrefersDark());

  // Слушаем системную тему, чтобы режим «system» реагировал мгновенно (TЗ §6).
  useMemo(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const resolved = resolveTheme(setting, { prefersDark });
    return {
      setting,
      resolved,
      tokens: getSemanticTheme(resolved),
      setSetting,
    };
  }, [setting, prefersDark]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
