/** Выбор перевода Библии: единый источник для ридера и шапки (пункт 4 владельца). */
const KEY = 'put.bibleTranslation';
let current: string | null = null;
const listeners = new Set<(v: string | null) => void>();

export function initTranslationFromStorage(): string | null {
  if (typeof window === 'undefined') return current;
  try {
    current = window.localStorage.getItem(KEY);
  } catch {
    /* ignore */
  }
  return current;
}
export function getTranslation(): string | null {
  return current;
}
export function setTranslation(v: string | null): void {
  current = v;
  try {
    if (v && typeof window !== 'undefined') window.localStorage.setItem(KEY, v);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l(v));
}
export function subscribeTranslation(fn: (v: string | null) => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
