'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  Button,
  LoadingState,
  ErrorState,
  EmptyState,
  SegmentedControl,
  useTheme,
  type SegmentOption,
} from '@put/ui';
import {
  fetchChapter,
  fetchTranslations,
  type ChapterData,
  type TranslationInfo,
} from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';
import {
  HIGHLIGHT_PALETTE,
  highlightBackground,
  loadHighlights,
  saveHighlights,
  type HighlightMap,
} from '@/lib/highlights';
import { isJesusWords } from '@/lib/jesus-words';
import { ordinalRu, ordinalEn } from '@/lib/ordinals';

const LINE_HEIGHT = 1.7; // ТЗ §6
const FONT_KEY = 'put.bibleFontSize';
const TR_KEY = 'put.bibleTranslation'; // пункт 1: перевод запоминается
const clampSize = (n: number) => Math.min(28, Math.max(14, Math.round(n)));

interface PaletteState {
  verses: number[];
  x: number;
  y: number;
} // пункт 3: несколько стихов

export function ChapterReaderClient() {
  const params = useParams<{ book: string; chapter: string }>();
  const code = (params.book ?? '').toUpperCase();
  const chapter = Number(params.chapter) || 1;
  const router = useRouter();
  const { t, i18n } = useTranslation('bible');
  const { tokens } = useTheme();
  const lang = i18n.language === 'en' ? 'en' : 'ru';

  const [data, setData] = useState<ChapterData | null>(null);
  const [err, setErr] = useState(false);
  const [translations, setTranslations] = useState<TranslationInfo[]>([]);
  const [translation, setTranslation] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(TR_KEY);
  });
  const [fontSize, setFontSize] = useState(16);
  const [highlights, setHighlights] = useState<HighlightMap>({});
  const [palette, setPalette] = useState<PaletteState | null>(null);
  const [jwOn, setJwOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const ttsLang = translation === 'WEB' ? 'en-US' : 'ru-RU';

  useEffect(() => {
    const saved = Number(localStorage.getItem(FONT_KEY));
    if (Number.isFinite(saved) && saved > 0) setFontSize(clampSize(saved));
  }, []);

  useEffect(() => {
    void fetchTranslations()
      .then((list) => {
        setTranslations(list);
        // Пункт 1: перевод по умолчанию = язык интерфейса, если выбора не было.
        setTranslation((cur) => {
          if (cur && list.some((x) => x.code === cur)) return cur;
          const preferred = lang === 'en' ? 'WEB' : 'SYNOD';
          const next = list.some((x) => x.code === preferred) ? preferred : (list[0]?.code ?? null);
          if (next) localStorage.setItem(TR_KEY, next);
          return next;
        });
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = useCallback(async () => {
    if (!translation) return; // ждём разрешения перевода, чтобы не мигать WEB→SYNOD
    setErr(false);
    try {
      setData(await fetchChapter(code, chapter, translation));
    } catch {
      setErr(true);
    }
  }, [code, chapter, translation]);
  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (translation) setHighlights(loadHighlights(translation, code, chapter));
  }, [translation, code, chapter]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [code, chapter, translation]);
  useEffect(
    () => () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window)
        window.speechSynthesis.cancel();
    },
    [],
  );

  function chooseTranslation(next: string) {
    setTranslation(next);
    try {
      localStorage.setItem(TR_KEY, next);
    } catch {
      /* ignore */
    }
  }

  function commitHighlights(next: HighlightMap) {
    setHighlights(next);
    if (translation) saveHighlights(translation, code, chapter, next);
  }
  function paintVerses(verses: number[], hex: string | null) {
    const next = { ...highlights };
    for (const v of verses) {
      if (hex === null) delete next[v];
      else next[v] = hex;
    }
    commitHighlights(next);
    setPalette(null);
    window.getSelection()?.removeAllRanges();
  }
  function onVerseClick(e: React.MouseEvent<HTMLParagraphElement>, verse: number) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setPalette({ verses: [verse], x: rect.left + rect.width / 2, y: rect.bottom + 6 });
  }
  // Пункт 3: выделение может охватывать несколько стихов — красим весь диапазон.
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
    const hi = Math.min(Math.max(from, to), lo + 149); // защита от случайного выделения всей главы
    const verses = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const rect = range.getBoundingClientRect();
    setPalette({ verses, x: rect.left + rect.width / 2, y: rect.bottom + 6 });
  }
  useEffect(() => {
    if (!palette) return;
    const close = () => setPalette(null);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [palette]);

  function changeSize(delta: number) {
    const next = clampSize(fontSize + delta);
    setFontSize(next);
    try {
      localStorage.setItem(FONT_KEY, String(next));
    } catch {
      /* ignore */
    }
  }

  // Пункт 4: озвучка по стихам со словами «Стих первый…», а не цифрами.
  function toggleSpeak() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !data) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const word = (n: number) => (ttsLang === 'ru-RU' ? ordinalRu(n) : ordinalEn(n));
    const prefix = ttsLang === 'ru-RU' ? 'Стих' : 'Verse';
    data.verses.forEach((v, idx) => {
      const u = new SpeechSynthesisUtterance(`${prefix} ${word(v.verseNumber)}. ${v.text}`);
      u.lang = ttsLang;
      u.rate = 0.95;
      if (idx === data.verses.length - 1) u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
    });
    setSpeaking(true);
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
  if (data.verses.length === 0)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <EmptyState
          title={t('emptyTitle')}
          description={t('emptyDesc')}
          action={{ children: t('backToBook'), onClick: () => router.push(`/bible/${code}`) }}
        />
      </main>
    );

  const total = data.book.chapterCount;
  const opts: SegmentOption<string>[] = translations.map((tr) => ({
    value: tr.code,
    label: tr.abbreviation || tr.name,
  }));
  const activeTranslation = translation ?? '';

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        <Link href={`/bible/${code}`} className="text-sm" style={{ color: tokens.link }}>
          {t('backToChapters')}
        </Link>
        <h1 className="mb-1 mt-2 text-2xl font-bold" style={{ color: tokens.text }}>
          {bookName(code, lang)} {chapter}
        </h1>
        <p className="mb-4 text-sm" style={{ color: tokens.textSecondary }}>
          {data.translation.name}
        </p>

        {opts.length > 1 && (
          <div className="mb-4">
            <SegmentedControl
              options={opts}
              value={activeTranslation}
              onChange={chooseTranslation}
              ariaLabel={t('translation')}
            />
          </div>
        )}

        <div className="mb-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => changeSize(-2)}
            aria-label={t('fontSmaller')}
          >
            A−
          </Button>
          <div className="flex gap-2">
            {chapter > 1 && (
              <Link
                href={`/bible/${code}/${chapter - 1}`}
                className="text-sm"
                style={{ color: tokens.link }}
              >
                {t('prev')}
              </Link>
            )}
            {chapter < total && (
              <Link
                href={`/bible/${code}/${chapter + 1}`}
                className="text-sm"
                style={{ color: tokens.link }}
              >
                {t('next')}
              </Link>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => changeSize(2)}
            aria-label={t('fontBigger')}
          >
            A+
          </Button>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button
            variant={jwOn ? 'primary' : 'secondary'}
            size="sm"
            aria-pressed={jwOn}
            onClick={() => setJwOn((v) => !v)}
          >
            {t('jesusWords')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleSpeak}
            disabled={typeof window === 'undefined' || !('speechSynthesis' in window)}
          >
            {speaking ? t('stopListen') : t('listen')}
          </Button>
        </div>

        <article
          ref={articleRef}
          onMouseUp={onArticleMouseUp}
          style={{ fontSize, lineHeight: LINE_HEIGHT, color: tokens.text }}
        >
          {data.verses.map((v) => (
            <p
              key={v.verseNumber}
              data-verse={v.verseNumber}
              onClick={(e) => onVerseClick(e, v.verseNumber)}
              className="mb-3 cursor-pointer rounded-button px-2 py-1 transition-colors"
              style={{
                backgroundColor: highlights[v.verseNumber]
                  ? highlightBackground(highlights[v.verseNumber])
                  : 'transparent',
                color:
                  jwOn && isJesusWords(code, chapter, v.verseNumber) ? tokens.danger : tokens.text,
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
          {data.translation.attributionText}
        </footer>
      </div>

      {palette && (
        <div
          onMouseDown={(e) => e.stopPropagation()}
          className="fixed z-50 flex items-center gap-1 rounded-card p-2 shadow-lg"
          style={{
            left: Math.min(
              palette.x,
              (typeof window !== 'undefined' ? window.innerWidth : 1200) - 280,
            ),
            top: palette.y,
            transform: 'translateX(-50%)',
            backgroundColor: tokens.surface,
            border: `1px solid ${tokens.border}`,
          }}
          role="menu"
          aria-label={t('highlight')}
        >
          {HIGHLIGHT_PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={c.name}
              onClick={() => paintVerses(palette.verses, c.hex)}
              className="h-7 w-7 rounded-full border"
              style={{ backgroundColor: c.hex, borderColor: tokens.border }}
            />
          ))}
          <button
            type="button"
            title={t('clearHighlight')}
            aria-label={t('clearHighlight')}
            onClick={() => paintVerses(palette.verses, null)}
            className="ml-1 h-7 rounded-button px-2 text-xs"
            style={{ color: tokens.textSecondary, border: `1px solid ${tokens.border}` }}
          >
            ✕
          </button>
        </div>
      )}
    </main>
  );
}
