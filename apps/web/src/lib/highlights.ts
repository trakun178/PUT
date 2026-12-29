// Подсветка стихов цветом (ADR-019). На 6a — локально для всех (ADR-007);
// серверная синхронизация авторизованных — партия 6b.
export interface HighlightColor {
  name: string;
  hex: string;
}

export const HIGHLIGHT_PALETTE: HighlightColor[] = [
  { name: 'Жёлтый', hex: '#F2C94C' },
  { name: 'Зелёный', hex: '#6FCF97' },
  { name: 'Голубой', hex: '#56CCF2' },
  { name: 'Розовый', hex: '#FF8FB1' },
  { name: 'Фиолетовый', hex: '#BB6BD9' },
  { name: 'Оранжевый', hex: '#F2994A' },
];

export type HighlightMap = Record<number, string>; // verseNumber -> hex

function storageKey(translation: string, book: string, chapter: number): string {
  return `put.highlights.${translation}.${book}.${chapter}`;
}

export function loadHighlights(translation: string, book: string, chapter: number): HighlightMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(storageKey(translation, book, chapter));
    return raw ? (JSON.parse(raw) as HighlightMap) : {};
  } catch {
    return {};
  }
}

export function saveHighlights(
  translation: string,
  book: string,
  chapter: number,
  map: HighlightMap,
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(storageKey(translation, book, chapter), JSON.stringify(map));
  } catch {
    /* квота/приватный режим — молча игнорируем */
  }
}

// Полупрозрачная подложка поверх цвета, чтобы текст читался в обеих темах.
export function highlightBackground(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, 0.35)`;
}
