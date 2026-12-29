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

const LINE_HEIGHT = 1.7; // ТЗ §6
const FONT_KEY = 'put.bibleFontSize';
const clampSize = (n: number) => Math.min(28, Math.max(14, Math.round(n)));

interface PaletteState {
  verse: number;
  x: number;
  y: number;
}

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
  const [translation, setTranslation] = useState<string | undefined>(undefined);
  const [fontSize, setFontSize] = useState(16);
  const [highlights, setHighlights] = useState<HighlightMap>({});
  const [palette, setPalette] = useState<PaletteState | null>(null);
  const [jwOn, setJwOn] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const activeTranslation = translation ?? translations[0]?.code ?? '';
  const ttsLang = activeTranslation === 'WEB' ? 'en-US' : 'ru-RU';

  useEffect(() => {
    const saved = Number(localStorage.getItem(FONT_KEY));
    if (Number.isFinite(saved) && saved > 0) setFontSize(clampSize(saved));
  }, []);
  useEffect(() => {
    void fetchTranslations()
      .then(setTranslations)
      .catch(() => {});
  }, []);

  const load = useCallback(async () => {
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
    if (activeTranslation) setHighlights(loadHighlights(activeTranslation, code, chapter));
  }, [activeTranslation, code, chapter]);

  // Озвучка обрывается при смене главы/перевода и при уходе со страницы.
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [code, chapter, activeTranslation]);
  useEffect(
    () => () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window)
        window.speechSynthesis.cancel();
    },
    [],
  );

  function commitHighlights(next: HighlightMap) {
    setHighlights(next);
    if (activeTranslation) saveHighlights(activeTranslation, code, chapter, next);
  }
  function paintVerse(verse: number, hex: string | null) {
    const next = { ...highlights };
    if (hex === null) delete next[verse];
    else next[verse] = hex;
    commitHighlights(next);
    setPalette(null);
    window.getSelection()?.removeAllRanges();
  }
  function openPaletteAt(verse: number, x: number, y: number) {
    setPalette({ verse, x, y });
  }
  function onVerseClick(e: React.MouseEvent<HTMLParagraphElement>, verse: number) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    openPaletteAt(verse, rect.left + rect.width / 2, rect.bottom + 6);
  }
  function onArticleMouseUp() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    const startEl = (range.startContainer.parentElement as HTMLElement | null)?.closest(
      '[data-verse]',
    );
    const endEl = (range.endContainer.parentElement as HTMLElement | null)?.closest('[data-verse]');
    if (!startEl || startEl !== endEl) return;
    const verse = Number((startEl as HTMLElement).dataset.verse);
    if (!Number.isFinite(verse)) return;
    const rect = range.getBoundingClientRect();
    openPaletteAt(verse, rect.left + rect.width / 2, rect.bottom + 6);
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

  // Прослушивание главы: Web Speech API, локально и бесплатно (ADR-024).
  function toggleSpeak() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !data) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = data.verses.map((v) => `${v.verseNumber}. ${v.text}`).join(' ');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = ttsLang;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
    setSpeaking(true);
  }

  if (err)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <ErrorState
          message={t('errors.chapter', { defaultValue: 'Не удалось загрузить главу' })}
          onRetry={() => void load()}
        />
      </main>
    );
  if (!data)
    return (
      <main className="min-h-screen" style={{ backgroundColor: tokens.background }}>
        <LoadingState message={t('loading', { defaultValue: 'Загрузка…' })} />
      </main>
    );
  if (data.verses.length === 0)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <EmptyState
          title={t('emptyTitle', { defaultValue: 'Нет стихов' })}
          description={t('emptyDesc', { defaultValue: 'В этом переводе глава пуста' })}
          action={{
            children: t('backToBook', { defaultValue: 'К книге' }),
            onClick: () => router.push(`/bible/${code}`),
          }}
        />
      </main>
    );

  const total = data.book.chapterCount;
  const opts: SegmentOption<string>[] = translations.map((tr) => ({
    value: tr.code,
    label: tr.abbreviation || tr.name,
  }));

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        <Link href={`/bible/${code}`} className="text-sm" style={{ color: tokens.link }}>
          {t('backToChapters', { defaultValue: '← Главы' })}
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
              onChange={(v) => setTranslation(v)}
              ariaLabel={t('translation', { defaultValue: 'Перевод' })}
            />
          </div>
        )}

        <div className="mb-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => changeSize(-2)}
            aria-label={t('fontSmaller', { defaultValue: 'Меньше шрифт' })}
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
                {t('prev', { defaultValue: '← Пред.' })}
              </Link>
            )}
            {chapter < total && (
              <Link
                href={`/bible/${code}/${chapter + 1}`}
                className="text-sm"
                style={{ color: tokens.link }}
              >
                {t('next', { defaultValue: 'След. →' })}
              </Link>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => changeSize(2)}
            aria-label={t('fontBigger', { defaultValue: 'Больше шрифт' })}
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
            {t('jesusWords', { defaultValue: 'Слова Иисуса' })}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleSpeak}
            disabled={typeof window === 'undefined' || !('speechSynthesis' in window)}
          >
            {speaking
              ? t('stopListen', { defaultValue: '⏸ Остановить' })
              : t('listen', { defaultValue: '▶ Слушать' })}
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
          aria-label={t('highlight', { defaultValue: 'Подсветить стих' })}
        >
          {HIGHLIGHT_PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={c.name}
              onClick={() => paintVerse(palette.verse, c.hex)}
              className="h-7 w-7 rounded-full border"
              style={{ backgroundColor: c.hex, borderColor: tokens.border }}
            />
          ))}
          <button
            type="button"
            title={t('clearHighlight', { defaultValue: 'Убрать подсветку' })}
            aria-label={t('clearHighlight', { defaultValue: 'Убрать подсветку' })}
            onClick={() => paintVerse(palette.verse, null)}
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
