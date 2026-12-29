/**
 * Конвертер открытых public-domain переводов Библии (ADR-017).
 * Формат getbible.net v2 (подтверждён снимком структуры):
 *   корень { translation, ..., books: array[78] }
 *   book   { nr:number, name:string, chapters: array }
 *   chapter{ nr:number, verses: array }
 *   verse  { nr:number, text:string }
 * Канон = книги с nr в 1..66 → код BOOK_CODES[nr-1]; апокрифы (nr>66) отсекаются.
 * Запасные пути: словарь по кодам/номерам и scrollmapper-массив.
 * Сетевые обрывы — retry; резерв — prisma/import-data/raw/.
 * Запуск из apps/api: pnpm exec tsx tools/fetch-convert-scrollmapper.ts
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const BOOK_CODES = [
  'GEN',
  'EXO',
  'LEV',
  'NUM',
  'DEU',
  'JOS',
  'JDG',
  'RUT',
  '1SA',
  '2SA',
  '1KI',
  '2KI',
  '1CH',
  '2CH',
  'EZR',
  'NEH',
  'EST',
  'JOB',
  'PSA',
  'PRO',
  'ECC',
  'SNG',
  'ISA',
  'JER',
  'LAM',
  'EZK',
  'DAN',
  'HOS',
  'JOE',
  'AMO',
  'OBA',
  'JON',
  'MIC',
  'NAM',
  'HAB',
  'ZEP',
  'HAG',
  'ZEC',
  'MAL',
  'MAT',
  'MRK',
  'LUK',
  'JHN',
  'ACT',
  'ROM',
  '1CO',
  '2CO',
  'GAL',
  'EPH',
  'PHP',
  'COL',
  '1TH',
  '2TH',
  '1TI',
  '2TI',
  'TIT',
  'PHM',
  'HEB',
  'JAS',
  '1PE',
  '2PE',
  '1JN',
  '2JN',
  '3JN',
  'JUD',
  'REV',
];
const CODE_SET = new Set(BOOK_CODES);

interface TranslationMeta {
  code: string;
  name: string;
  abbreviation: string;
  languageCode: string;
  publisher: string;
  sourceName: string;
  licenseType: string;
  licenseReference: string;
  attributionText: string;
}
interface OurChapter {
  number: number;
  verses: Array<{ n: number; text: string }>;
}
interface OurBook {
  code: string;
  chapters: OurChapter[];
}
interface SMVerse {
  book_id?: number;
  book?: number;
  chapter?: number;
  chapter_number?: number;
  verse?: number;
  verse_number?: number;
  text?: string;
}

/* ---------- сеть с retry ---------- */
async function loadJson(url: string, attempts = 4): Promise<unknown | null> {
  for (let i = 1; i <= attempts; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'put-import-script' },
      });
      if (!res.ok) {
        console.log(
          `  ${url} → HTTP ${res.status}${res.status === 404 || res.status === 403 ? ' (пропуск без повтора)' : ''}`,
        );
        if (res.status === 404 || res.status === 403) return null;
        throw new Error(`HTTP ${res.status}`);
      }
      return (await res.json()) as unknown;
    } catch (e) {
      console.log(
        `  ${url} → попытка ${i}/${attempts}: ${(e as Error).message}`,
      );
      if (i < attempts) await new Promise((r) => setTimeout(r, 2000 * i));
    }
  }
  return null;
}

/* ---------- универсальные извлечения ---------- */
function pickNumber(cell: unknown, keys: string[], fallback: number): number {
  if (cell && typeof cell === 'object') {
    const o = cell as Record<string, unknown>;
    for (const k of keys) {
      const v = Number(o[k]);
      if (Number.isFinite(v) && v > 0) return v;
    }
  }
  return fallback;
}
function pickText(cell: unknown): string | null {
  if (typeof cell === 'string') return cell.trim() || null;
  if (!cell || typeof cell !== 'object') return null;
  const o = cell as Record<string, unknown>;
  for (const k of ['text', 'verse_text', 'text_content', 'verse', 'content']) {
    const v = o[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return null;
}
function resolveBookCode(key: string): string | null {
  if (CODE_SET.has(key)) return key;
  const upper = key.toUpperCase();
  if (CODE_SET.has(upper)) return upper;
  const n = Number(key);
  if (Number.isInteger(n) && n >= 1 && n <= 66) return BOOK_CODES[n - 1];
  return null;
}

/* ---------- стихи: массив объектов ИЛИ словарь по номерам ---------- */
function normalizeVerses(
  chapterVal: unknown,
): Array<{ n: number; text: string }> {
  if (Array.isArray(chapterVal)) {
    return chapterVal
      .map((cell, i) => ({
        n: pickNumber(cell, ['nr', 'verse', 'number', 'verse_number'], i + 1),
        text: pickText(cell),
      }))
      .filter(
        (v): v is { n: number; text: string } => v.text !== null && v.n > 0,
      )
      .sort((a, b) => a.n - b.n);
  }
  if (chapterVal && typeof chapterVal === 'object') {
    return Object.entries(chapterVal as Record<string, unknown>)
      .map(([k, cell]) => ({
        n: pickNumber(
          cell,
          ['nr', 'verse', 'number', 'verse_number'],
          Number(k) || 0,
        ),
        text: pickText(cell),
      }))
      .filter(
        (v): v is { n: number; text: string } => v.text !== null && v.n > 0,
      )
      .sort((a, b) => a.n - b.n);
  }
  return [];
}

/* ---------- главы: массив объектов ИЛИ словарь по номерам ---------- */
function normalizeChapters(bookVal: unknown): OurChapter[] {
  if (Array.isArray(bookVal)) {
    return bookVal
      .map((ch, i) => ({
        number: pickNumber(
          ch,
          ['nr', 'number', 'chapter', 'chapter_number'],
          i + 1,
        ),
        verses: normalizeVerses((ch as Record<string, unknown>)?.verses ?? ch),
      }))
      .filter((c) => Number.isFinite(c.number) && c.verses.length > 0)
      .sort((a, b) => a.number - b.number);
  }
  if (bookVal && typeof bookVal === 'object') {
    return Object.entries(bookVal as Record<string, unknown>)
      .map(([k, ch]) => ({ number: Number(k), verses: normalizeVerses(ch) }))
      .filter((c) => Number.isFinite(c.number) && c.verses.length > 0)
      .sort((a, b) => a.number - b.number);
  }
  return [];
}

/* ---------- ГЛАВНЫЙ ПУТЬ: getbible v2, массив books с nr ---------- */
interface ApocryphaBookOut {
  code: string;
  titleText: string;
  chapters: OurChapter[];
}
interface CanonResult {
  canon: OurBook[];
  apocrypha: ApocryphaBookOut[];
}

function fromGetBibleBooksArray(parsed: unknown): CanonResult | null {
  const root = parsed as Record<string, unknown> | null;
  if (!root || typeof root !== 'object' || Array.isArray(root)) return null;
  const booksArr = root.books;
  if (!Array.isArray(booksArr)) return null;
  const seenCanon = new Set<string>();
  const seenApk = new Set<string>();
  const canon: OurBook[] = [];
  const apocrypha: ApocryphaBookOut[] = [];
  for (const item of booksArr as Array<Record<string, unknown>>) {
    const nr = Number(item.nr);
    if (!Number.isInteger(nr) || nr < 1) continue;
    if (nr <= 66) {
      const code = BOOK_CODES[nr - 1];
      if (seenCanon.has(code)) continue;
      const chapters = normalizeChapters(item.chapters);
      if (chapters.length > 0) {
        canon.push({ code, chapters });
        seenCanon.add(code);
      }
    } else {
      const code = `APK${nr}`;
      if (seenApk.has(code)) continue;
      const chapters = normalizeChapters(item.chapters);
      if (chapters.length > 0) {
        apocrypha.push({
          code,
          titleText: String(item.name ?? code),
          chapters,
        });
        seenApk.add(code);
      }
    }
  }
  if (canon.length >= 60) {
    console.log(
      `  канон ${canon.length}/66, апокрифов собрано ${apocrypha.length}`,
    );
    return {
      canon: canon.sort(
        (a, b) => BOOK_CODES.indexOf(a.code) - BOOK_CODES.indexOf(b.code),
      ),
      apocrypha,
    };
  }
  return null;
}

/* ---------- запасной: словарь книг по кодам/номерам ---------- */
function parseContainer(container: unknown): OurBook[] {
  if (!container || typeof container !== 'object' || Array.isArray(container))
    return [];
  const books: OurBook[] = [];
  for (const [key, val] of Object.entries(
    container as Record<string, unknown>,
  )) {
    const code = resolveBookCode(key);
    if (!code) continue;
    const chapters = normalizeChapters(val);
    if (chapters.length > 0) books.push({ code, chapters });
  }
  return books.sort(
    (a, b) => BOOK_CODES.indexOf(a.code) - BOOK_CODES.indexOf(b.code),
  );
}
function fromGetBibleDict(parsed: unknown): OurBook[] | null {
  const root = parsed as Record<string, unknown> | null;
  if (!root || typeof root !== 'object' || Array.isArray(root)) return null;
  for (const c of [root.verses, root.books, root.data, root]) {
    const books = parseContainer(c);
    if (books.length >= 60) return books;
  }
  return null;
}

/* ---------- запасной: scrollmapper плоский массив ---------- */
function fromScrollmapper(parsed: unknown): OurBook[] | null {
  if (!Array.isArray(parsed) || parsed.length === 0) return null;
  const byBook = new Map<
    number,
    Map<number, Array<{ n: number; text: string }>>
  >();
  for (const raw of parsed as Array<Record<string, unknown>>) {
    const bookId = Number(raw.book_id ?? raw.book);
    const chapter = Number(raw.chapter ?? raw.chapter_number);
    const text = pickText(raw);
    if (!Number.isFinite(bookId) || !Number.isFinite(chapter) || !text)
      continue;
    const n = pickNumber(raw, ['nr', 'verse', 'number', 'verse_number'], 0);
    if (!byBook.has(bookId)) byBook.set(bookId, new Map());
    const ch = byBook.get(bookId)!;
    if (!ch.has(chapter)) ch.set(chapter, []);
    ch.get(chapter)!.push({ n, text });
  }
  const books = [...byBook.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([bookId, chapters]) => ({
      code: BOOK_CODES[bookId - 1],
      chapters: [...chapters.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([number, vs]) => ({
          number,
          verses: vs.sort((a, b) => a.n - b.n),
        })),
    }))
    .filter((b) => CODE_SET.has(b.code));
  return books.length >= 60 ? books : null;
}

function parseAny(parsed: unknown): CanonResult | null {
  const gb = fromGetBibleBooksArray(parsed);
  if (gb) return gb;
  const dict = fromGetBibleDict(parsed);
  if (dict) return { canon: dict, apocrypha: [] };
  const sm = fromScrollmapper(parsed);
  if (sm) return { canon: sm, apocrypha: [] };
  return null;
}

/* ---------- снимок структуры (страховка) ---------- */
function describe(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return `array[${value.length}]`;
  return typeof value;
}
function innerKeys(obj: Record<string, unknown>): string {
  const ks = Object.keys(obj);
  const shown = ks
    .slice(0, 8)
    .map((k) => `${JSON.stringify(k)}:${describe(obj[k])}`)
    .join(', ');
  return ks.length > 8 ? `${shown}, …(+${ks.length - 8})` : shown;
}
function dumpFull(parsed: unknown): void {
  if (!parsed || typeof parsed !== 'object') {
    console.log(`  корень: ${describe(parsed)}`);
    return;
  }
  if (Array.isArray(parsed)) {
    console.log(
      `  корень: array[${parsed.length}], первый: ${describe(parsed[0])}`,
    );
    if (parsed[0] && typeof parsed[0] === 'object' && !Array.isArray(parsed[0]))
      console.log(`    { ${innerKeys(parsed[0] as Record<string, unknown>)} }`);
    return;
  }
  const o = parsed as Record<string, unknown>;
  console.log(`  ВСЕ ключи (${Object.keys(o).length}):`);
  for (const [k, v] of Object.entries(o)) {
    if (v && typeof v === 'object' && !Array.isArray(v))
      console.log(
        `    ${JSON.stringify(k)} → object { ${innerKeys(v as Record<string, unknown>)} }`,
      );
    else if (Array.isArray(v)) {
      const f = v[0];
      console.log(
        `    ${JSON.stringify(k)} → array[${v.length}] first: ${f && typeof f === 'object' && !Array.isArray(f) ? `{ ${innerKeys(f as Record<string, unknown>)} }` : describe(f)}`,
      );
    } else console.log(`    ${JSON.stringify(k)} → ${describe(v)}`);
  }
}

async function loadFromCandidates(urls: string[]): Promise<CanonResult | null> {
  for (const url of urls) {
    const parsed = await loadJson(url);
    if (!parsed) continue;
    const res = parseAny(parsed);
    if (res) {
      console.log(`  ✓ источник: ${url}`);
      return res;
    }
    console.log(`  ${url} → формат не подошли, снимок:`);
    dumpFull(parsed);
  }
  return null;
}

function readLocalRaw(name: string): CanonResult | null {
  const p = join('prisma/import-data/raw', name);
  if (!existsSync(p)) return null;
  try {
    const parsed = JSON.parse(readFileSync(p, 'utf8')) as unknown;
    const res = parseAny(parsed);
    if (res) {
      console.log(`  ✓ локальный резерв: ${p}`);
      return res;
    }
    console.log(`  ${p} → снимок:`);
    dumpFull(parsed);
    return null;
  } catch {
    return null;
  }
}

const RU_CANDIDATES = ['https://api.getbible.net/v2/synodal.json'];
const EN_CANDIDATES = ['https://api.getbible.net/v2/web.json'];

function writeCanonFile(
  books: OurBook[],
  meta: TranslationMeta,
  outFile: string,
): void {
  mkdirSync('prisma/import-data', { recursive: true });
  const verseCount = books.reduce(
    (s, b) => s + b.chapters.reduce((x, c) => x + c.verses.length, 0),
    0,
  );
  writeFileSync(
    join('prisma/import-data', outFile),
    JSON.stringify({ translation: meta, books }, null, 2),
  );
  console.log(`✓ ${outFile}: книг ${books.length}, стихов ${verseCount}`);
}

function writeApocryphaFile(
  apocrypha: ApocryphaBookOut[],
  meta: TranslationMeta,
  outFile: string,
): void {
  mkdirSync('prisma/import-data', { recursive: true });
  const verseCount = apocrypha.reduce(
    (s, b) => s + b.chapters.reduce((x, c) => x + c.verses.length, 0),
    0,
  );
  writeFileSync(
    join('prisma/import-data', outFile),
    JSON.stringify({ translation: meta, apocryphaBooks: apocrypha }, null, 2),
  );
  console.log(
    `✓ ${outFile}: апокрифов ${apocrypha.length}, стихов ${verseCount}`,
  );
}

const META_RU: TranslationMeta = {
  code: 'SYNOD',
  name: 'Синодальный перевод',
  abbreviation: 'Синод.',
  languageCode: 'ru',
  publisher: 'Историческое издание 1876 года',
  sourceName: 'getbible.net v2 (public domain)',
  licenseType: 'public_domain',
  licenseReference: 'https://api.getbible.net/v2/',
  attributionText: 'Синодальный перевод Библии (1876): общественное достояние.',
};
const META_EN: TranslationMeta = {
  code: 'WEB',
  name: 'World English Bible',
  abbreviation: 'WEB',
  languageCode: 'en',
  publisher: 'Public domain edition',
  sourceName: 'getbible.net v2 (public domain)',
  licenseType: 'public_domain',
  licenseReference: 'https://api.getbible.net/v2/',
  attributionText: 'World English Bible: public domain.',
};

async function main(): Promise<void> {
  const ru =
    (await loadFromCandidates(RU_CANDIDATES)) ?? readLocalRaw('synodal.json');
  if (!ru)
    throw new Error(
      'Русский перевод не распознан. Снимок структуры — в логе выше.',
    );
  writeCanonFile(ru.canon, META_RU, 'SYNOD.json');
  writeApocryphaFile(ru.apocrypha, META_RU, 'SYNOD-apocrypha.json');

  const en =
    (await loadFromCandidates(EN_CANDIDATES)) ?? readLocalRaw('web.json');
  if (!en)
    throw new Error(
      'Английский перевод не распознан. Снимок структуры — в логе выше.',
    );
  writeCanonFile(en.canon, META_EN, 'WEB.json');
  writeApocryphaFile(en.apocrypha, META_EN, 'WEB-apocrypha.json');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
