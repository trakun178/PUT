/** Личный список молитв из стихов (Roadmap Этап 1). Гость: localStorage (ADR-007). */
export interface PrayerItem {
  id: string;
  bookCode: string;
  chapter: number;
  verseFrom: number;
  verseTo: number;
  reference: string;
  text: string;
  createdAt: string;
}

const KEY = 'put.prayers';

export function listPrayers(): PrayerItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as PrayerItem[];
  } catch {
    return [];
  }
}

export function addPrayer(item: Omit<PrayerItem, 'id' | 'createdAt'>): void {
  if (typeof window === 'undefined') return;
  const list = listPrayers();
  const dup = list.some(
    (p) =>
      p.bookCode === item.bookCode &&
      p.chapter === item.chapter &&
      p.verseFrom === item.verseFrom &&
      p.verseTo === item.verseTo,
  );
  if (dup) return;
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`;
  list.unshift({ ...item, id, createdAt: new Date().toISOString() });
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function removePrayer(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(listPrayers().filter((p) => p.id !== id)));
  } catch {
    /* ignore */
  }
}
