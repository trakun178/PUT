'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, LoadingState, ErrorState, useTheme } from '@put/ui';
import {
  fetchApocryphaBooks,
  fetchApocryphaChapter,
  type ApocryphaBookInfo,
  type ApocryphaChapterData,
} from '@/lib/apocrypha-api';
import {
  loadHighlights,
  saveHighlights,
  type HighlightMap,
  highlightBackground,
} from '@/lib/highlights';
import { addPrayer } from '@/lib/prayers';
import { VerseActionMenu, type VerseMenuState } from '@/components/verse-action-menu';
import { PhotoVerseModal, type PhotoVersePayload } from '@/components/photo-verse';

const APOC = 'APOC'; // ключ подсветок апокрифов, отдельно от канона

export function ApocryphaChaptersClient() {
  const params = useParams<{ code: string }>();
  const code = (params.code ?? '').toUpperCase();
  const router = useRouter();
  const { t } = useTranslation('bible');
  const { tokens } = useTheme();
  const [book, setBook] = useState<{ titleText: string; chapterCount: number } | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      const list = await fetchApocryphaBooks();
      setBook(list.find((b) => b.code === code) ?? null);
    } catch {
      setErr(true);
    }
  }, [code]);
  useEffect(() => {
    void load();
  }, [load]);

  if (err)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <ErrorState message={t('errors.load')} onRetry={() => void load()} />
      </main>
    );
  if (!book)
    return (
      <main className="min-h-screen" style={{ backgroundColor: tokens.background }}>
        <LoadingState message={t('loading')} />
      </main>
    );

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        <div style={{ marginBottom: 12 }}>
          <Button variant="secondary" size="sm" onClick={() => router.push('/books')}>
            {t('backToBooks')}
          </Button>
        </div>
        <h1 className="mb-6 text-2xl font-bold" style={{ color: tokens.text }}>
          {book.titleText}
        </h1>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
            gap: 8,
          }}
        >
          {Array.from({ length: book.chapterCount }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={`/books/${code}/${n}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 44,
                borderRadius: tokens.radiusButton,
                backgroundColor: tokens.surface,
                border: `1px solid ${tokens.border}`,
                color: tokens.text,
                fontWeight: 600,
                textDecoration: 'none',
                boxShadow: tokens.shadowSm,
              }}
            >
              {n}
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}

export function ApocryphaReaderClient() {
  const params = useParams<{ code: string; chapter: string }>();
  const code = (params.code ?? '').toUpperCase();
  const chapter = Number(params.chapter) || 1;
  const router = useRouter();
  const { t } = useTranslation('bible');
  const { tokens } = useTheme();
  const [data, setData] = useState<ApocryphaChapterData | null>(null);
  const [books, setBooks] = useState<ApocryphaBookInfo[]>([]);
  const [err, setErr] = useState(false);
  const [highlights, setHighlights] = useState<HighlightMap>({});
  const [menu, setMenu] = useState<VerseMenuState | null>(null);
  const [photo, setPhoto] = useState<PhotoVersePayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    setErr(false);
    try {
      setData(await fetchApocryphaChapter(code, chapter));
    } catch {
      setErr(true);
    }
  }, [code, chapter]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    void fetchApocryphaBooks()
      .then(setBooks)
      .catch(() => setBooks([]));
  }, []);
  useEffect(() => {
    setHighlights(loadHighlights(APOC, code, chapter));
  }, [code, chapter]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [menu]);

  const total = books.find((b) => b.code === code)?.chapterCount ?? chapter;

  function verseText(v: number): string {
    return data?.verses.find((x) => x.verseNumber === v)?.text ?? '';
  }
  function paintVerses(verses: number[], hex: string | null) {
    const next = { ...highlights };
    for (const v of verses) {
      if (hex === null) delete next[v];
      else next[v] = hex;
    }
    setHighlights(next);
    saveHighlights(APOC, code, chapter, next);
    setMenu(null);
    window.getSelection()?.removeAllRanges();
  }
  function openMenu(verses: number[], x: number, y: number) {
    setMenu({ verses, x, y, stage: 'actions' });
  }
  function onVerseClick(e: React.MouseEvent<HTMLParagraphElement>, verse: number) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    openMenu([verse], rect.left + rect.width / 2, rect.bottom + 6);
  }
  function onArticleMouseUp() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const startEl = (range.startContainer.parentElement as HTMLElement | null)?.closest(
      '[data-verse]',
    );
    const endEl = (range.endContainer.parentElement as HTMLElement | null)?.closest('[data-verse]');
    if (!startEl || !endEl) return;
    const from = Number((startEl as HTMLElement).dataset.verse);
    const to = Number((endEl as HTMLElement).dataset.verse);
    if (!Number.isFinite(from) || !Number.isFinite(to)) return;
    const lo = Math.min(from, to);
    const hi = Math.min(Math.max(from, to), lo + 149);
    const rect = range.getBoundingClientRect();
    openMenu(
      Array.from({ length: hi - lo + 1 }, (_, i) => lo + i),
      rect.left + rect.width / 2,
      rect.bottom + 6,
    );
  }
  function addToPrayer(verses: number[]) {
    if (!data) return;
    const from = Math.min(...verses);
    const to = Math.max(...verses);
    const text = verses
      .map((v) => verseText(v))
      .filter(Boolean)
      .join(' ');
    if (!text) return;
    addPrayer({
      bookCode: `APOC:${code}`,
      chapter,
      verseFrom: from,
      verseTo: to,
      reference: `${data.book.titleText} ${chapter}:${from === to ? String(from) : `${from}-${to}`}`,
      text,
    });
    setMenu(null);
    setToast(t('common:menuAdded'));
  }
  function openPhoto(verses: number[]) {
    if (!data) return;
    const from = Math.min(...verses);
    const to = Math.max(...verses);
    setPhoto({
      text: verses
        .slice(0, 4)
        .map((v) => verseText(v))
        .filter(Boolean)
        .join(' '),
      reference: `${data.book.titleText} ${chapter}:${from === to ? String(from) : `${from}-${to}`}`,
    });
    setMenu(null);
  }

  if (err)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <ErrorState message={t('errors.chapter')} onRetry={() => void load()} />
      </main>
    );
  if (!data)
    return (
      <main className="min-h-screen" style={{ backgroundColor: tokens.background }}>
        <LoadingState message={t('loading')} />
      </main>
    );

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        {/* Навигация: слева «Главы»+«Пред.», центр — название, справа «След.» */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <div style={{ justifySelf: 'start', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button variant="secondary" size="sm" onClick={() => router.push(`/books/${code}`)}>
              {t('backToChapters')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={chapter <= 1}
              onClick={() => router.push(`/books/${code}/${chapter - 1}`)}
            >
              {t('prev')}
            </Button>
          </div>
          <h1
            className="text-xl font-bold md:text-2xl"
            style={{ color: tokens.text, textAlign: 'center' }}
          >
            {data.book.titleText} {chapter}
          </h1>
          <div style={{ justifySelf: 'end' }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={chapter >= total}
              onClick={() => router.push(`/books/${code}/${chapter + 1}`)}
            >
              {t('next')}
            </Button>
          </div>
        </div>

        <Card
          elevation="elevated"
          padding="compact"
          style={{ marginBottom: 16, borderLeft: `4px solid ${tokens.accent}` }}
        >
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {t('apocryphaBanner')}
          </p>
        </Card>

        {toast && (
          <p role="status" className="mb-3 text-sm" style={{ color: tokens.success }}>
            {toast}
          </p>
        )}

        <article
          onMouseUp={onArticleMouseUp}
          style={{ fontSize: 18, lineHeight: 1.7, color: tokens.text }}
        >
          {data.verses.map((v) => (
            <p
              key={v.verseNumber}
              data-verse={v.verseNumber}
              onClick={(e) => onVerseClick(e, v.verseNumber)}
              className="mb-3 cursor-pointer px-2 py-1 transition-colors"
              style={{
                borderRadius: tokens.radiusButton,
                backgroundColor: highlights[v.verseNumber]
                  ? highlightBackground(highlights[v.verseNumber])
                  : 'transparent',
              }}
            >
              <sup className="mr-1 text-xs" style={{ color: tokens.textSecondary }}>
                {v.verseNumber}
              </sup>
              {v.text}
            </p>
          ))}
        </article>

        <footer
          className="mt-6 border-t pt-3 text-xs"
          style={{ borderColor: tokens.border, color: tokens.textSecondary }}
        >
          {t('apocryphaSource')}
        </footer>
      </div>

      {menu && (
        <VerseActionMenu
          state={menu}
          onColors={() => setMenu({ ...menu, stage: 'colors' })}
          onPaint={(hex) => paintVerses(menu.verses, hex)}
          onClear={() => paintVerses(menu.verses, null)}
          onPrayer={() => addToPrayer(menu.verses)}
          onPhoto={() => openPhoto(menu.verses)}
        />
      )}
      <PhotoVerseModal payload={photo} onClose={() => setPhoto(null)} />
    </main>
  );
}
