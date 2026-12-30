/** Выбор перевода и режим «Слова Иисуса»: единый источник для шапки и ридера. */
const TR_KEY = 'put.bibleTranslation';
const JW_KEY = 'put.bibleJesusWords';

let current: string | null = null;
let jw = false;
const trListeners = new Set<(v: string | null) => void>();
const jwListeners = new Set<(v: boolean) => void>();

export function initTranslationFromStorage(): string | null {
  if (typeof window === 'undefined') return current;
  try {
    current = window.localStorage.getItem(TR_KEY);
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
    if (v && typeof window !== 'undefined') window.localStorage.setItem(TR_KEY, v);
  } catch {
    /* ignore */
  }
  trListeners.forEach((l) => l(v));
}
export function subscribeTranslation(fn: (v: string | null) => void): () => void {
  trListeners.add(fn);
  return () => {
    trListeners.delete(fn);
  };
}

export function initJwFromStorage(): boolean {
  if (typeof window === 'undefined') return jw;
  try {
    jw = window.localStorage.getItem(JW_KEY) === '1';
  } catch {
    /* ignore */
  }
  return jw;
}
export function getJw(): boolean {
  return jw;
}
export function setJw(v: boolean): void {
  jw = v;
  try {
    if (typeof window !== 'undefined') window.localStorage.setItem(JW_KEY, v ? '1' : '0');
  } catch {
    /* ignore */
  }
  jwListeners.forEach((l) => l(v));
}
export function subscribeJw(fn: (v: boolean) => void): () => void {
  jwListeners.add(fn);
  return () => {
    jwListeners.delete(fn);
  };
}
