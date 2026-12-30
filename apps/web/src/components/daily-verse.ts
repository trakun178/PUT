/**
 * Кураторский список «фото-стихов»: ссылка на стих + короткое размышление
 * (собственные формулировки команды, без копирования охраняемых текстов).
 * Текст стиха подтягивается из БД через API чтения (approved-переводы).
 * Фон — отрисованные SVG-сцены (ADR-026: без чужих фото до проверки прав).
 */
export interface DailyRef {
  book: string;
  chapter: number;
  verse: number;
  reflRu: string;
  reflEn: string;
}

export const DAILY_REFS: DailyRef[] = [
  {
    book: 'JHN',
    chapter: 3,
    verse: 16,
    reflRu: 'Любовь Бога измерима не словами, а подарком — Сыном.',
    reflEn: "God's love is measured not by words but by the gift of the Son.",
  },
  {
    book: 'PSA',
    chapter: 23,
    verse: 1,
    reflRu: 'Покой начинается с доверия Пастырю, а не с обстоятельств.',
    reflEn: 'Rest begins with trust in the Shepherd, not in circumstances.',
  },
  {
    book: 'MAT',
    chapter: 5,
    verse: 14,
    reflRu: 'Свет не спорит с тьмой — он просто светит.',
    reflEn: 'Light does not argue with darkness — it simply shines.',
  },
  {
    book: 'ISA',
    chapter: 40,
    verse: 31,
    reflRu: 'Сила приходит не от темпа, а от надежды на Господа.',
    reflEn: 'Strength comes not from pace but from hope in the Lord.',
  },
  {
    book: 'PHP',
    chapter: 4,
    verse: 13,
    reflRu: '«Всё могу» — не про амбиции, а про Того, Кто укрепляет.',
    reflEn: '"I can do all things" is not about ambition but about the One who strengthens.',
  },
  {
    book: 'ROM',
    chapter: 8,
    verse: 28,
    reflRu: 'Промысел видит узор там, где мы видим нити.',
    reflEn: 'Providence sees the pattern where we see threads.',
  },
  {
    book: 'JER',
    chapter: 29,
    verse: 11,
    reflRu: 'План мира больше текущей боли.',
    reflEn: 'The plan of peace is greater than the present pain.',
  },
  {
    book: 'MAT',
    chapter: 11,
    verse: 28,
    reflRu: 'Прийти уставшим — это тоже молитва.',
    reflEn: 'Coming weary is itself a prayer.',
  },
  {
    book: 'PSA',
    chapter: 119,
    verse: 105,
    reflRu: 'Слово освещает шаг, а не весь путь сразу.',
    reflEn: 'The Word lights the step, not the whole road at once.',
  },
  {
    book: 'JHN',
    chapter: 14,
    verse: 27,
    reflRu: 'Мир Христа — не отсутствие бури, а присутствие Тихого.',
    reflEn: "Christ's peace is not the absence of storm but the presence of the Still One.",
  },
  {
    book: 'GAL',
    chapter: 6,
    verse: 9,
    reflRu: 'Не останавливайся на пороге жатвы.',
    reflEn: 'Do not stop at the threshold of the harvest.',
  },
  {
    book: 'HEB',
    chapter: 11,
    verse: 1,
    reflRu: 'Вера — уверенность в невидимом фундаменте.',
    reflEn: 'Faith is confidence in the unseen foundation.',
  },
  {
    book: 'MAT',
    chapter: 6,
    verse: 33,
    reflRu: 'Порядок приоритетов лечит суету.',
    reflEn: 'Right order of priorities heals anxiety.',
  },
  {
    book: 'PSA',
    chapter: 46,
    verse: 2,
    reflRu: 'Бог — прибежище, а не запасной план.',
    reflEn: 'God is a refuge, not a backup plan.',
  },
];

export interface ArtScene {
  sky: [string, string];
  hill: string;
  hill2: string;
  accent: string;
  sunX: number;
  sunY: number;
  stars?: boolean;
}

export const ART_SCENES: ArtScene[] = [
  {
    sky: ['#12365C', '#1E4E79'],
    hill: '#0B2438',
    hill2: '#0E2E46',
    accent: '#D6A94E',
    sunX: 300,
    sunY: 52,
  },
  {
    sky: ['#F2B361', '#E2795B'],
    hill: '#5A2E3A',
    hill2: '#71404B',
    accent: '#FFF3D6',
    sunX: 120,
    sunY: 60,
  },
  {
    sky: ['#0B1F33', '#173B63'],
    hill: '#081826',
    hill2: '#0C2337',
    accent: '#E8EEF5',
    sunX: 330,
    sunY: 40,
    stars: true,
  },
  {
    sky: ['#7FA6D9', '#BBD3EE'],
    hill: '#2E5B86',
    hill2: '#3E6E9C',
    accent: '#FFF8E7',
    sunX: 90,
    sunY: 44,
  },
  {
    sky: ['#14555A', '#2E8B8B'],
    hill: '#0C3B3E',
    hill2: '#124A4D',
    accent: '#F2E8C9',
    sunX: 250,
    sunY: 48,
  },
  {
    sky: ['#5B3A6E', '#8A5A83'],
    hill: '#33203E',
    hill2: '#432B50',
    accent: '#F4D9A6',
    sunX: 200,
    sunY: 56,
    stars: true,
  },
];

export function dayIndex(offset = 0): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const doy = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return (doy + offset) % DAILY_REFS.length;
}
