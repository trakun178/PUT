'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, LoadingState, ErrorState, EmptyState, useTheme } from '@put/ui';
import { fetchChapter, type ChapterData } from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';
import {
  loadHighlights,
  saveHighlights,
  type HighlightMap,
  highlightBackground,
} from '@/lib/highlights';
import { isJesusWords } from '@/lib/jesus-words';
import { ordinalRu, ordinalEn } from '@/lib/ordinals';
import { addPrayer } from '@/lib/prayers';
import {
  initTranslationFromStorage,
  subscribeTranslation,
  initJwFromStorage,
  subscribeJw,
} from '@/lib/translation-store';
import { VerseActionMenu, type VerseMenuState } from '@/components/verse-action-menu';
import { PhotoVerseModal, type PhotoVersePayload } from '@/components/photo-verse';
import { ChapterOrnament } from '@/components/ornaments';

const LINE_HEIGHT = 1.7; // ТЗ §6
const FONT_KEY = 'put.bibleFontSize';
const clampSize = (n: number) => Math.min(28, Math.max(14, Math.round(n)));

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
  const [translation, setTranslationState] = useState<string | null>(() =>
    initTranslationFromStorage(),
  );
  const [jwOn, setJwOn] = useState<boolean>(() => initJwFromStorage());
  const [fontSize, setFontSize] = useState(16);
  const [highlights, setHighlights] = useState<HighlightMap>({});
  const [menu, setMenu] = useState<VerseMenuState | null>(null);
  const [photo, setPhoto] = useState<PhotoVersePayload | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const articleRef = useRef<HTMLElement | null>(null);

  const ttsLang = translation === 'WEB' ? 'en-US' : 'ru-RU';

  useEffect(() => subscribeTranslation(setTranslationState), []);
  useEffect(() => subscribeJw(setJwOn), []);
  useEffect(() => {
    const saved = Number(localStorage.getItem(FONT_KEY));
    if (Number.isFinite(saved) && saved > 0) setFontSize(clampSize(saved));
  }, []);

  const load = useCallback(async () => {
    if (!translation) return;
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

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(id);
  }, [toast]);

  function verseText(v: number): string {
    return data?.verses.find((x) => x.verseNumber === v)?.text ?? '';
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
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [menu]);

  function addToPrayer(verses: number[]) {
    const from = Math.min(...verses);
    const to = Math.max(...verses);
    const text = verses
      .map((v) => verseText(v))
      .filter(Boolean)
      .join(' ');
    if (!text) return;
    addPrayer({
      bookCode: code,
      chapter,
      verseFrom: from,
      verseTo: to,
      reference: `${bookName(code, lang)} ${chapter}:${from === to ? String(from) : `${from}-${to}`}`,
      text,
    });
    setMenu(null);
    setToast(t('common:menuAdded'));
  }
  function openPhoto(verses: number[]) {
    const from = Math.min(...verses);
    const to = Math.max(...verses);
    const picked = verses
      .slice(0, 4)
      .map((v) => verseText(v))
      .filter(Boolean)
      .join(' ');
    setPhoto({
      text: picked,
      reference: `${bookName(code, lang)} ${chapter}:${from === to ? String(from) : `${from}-${to}`}`,
    });
    setMenu(null);
  }

  function changeSize(delta: number) {
    const next = clampSize(fontSize + delta);
    setFontSize(next);
    try {
      localStorage.setItem(FONT_KEY, String(next));
    } catch {
      /* ignore */
    }
  }

  function toggleSpeak() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !data) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const prefix = ttsLang === 'ru-RU' ? 'Стих' : 'Verse';
    const word = (n: number) => (ttsLang === 'ru-RU' ? ordinalRu(n) : ordinalEn(n));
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

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        {/* Одна строка: слева «Главы»+«Пред.», центр — заголовок, справа «След.» */}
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
            <Button variant="secondary" size="sm" onClick={() => router.push(`/bible/${code}`)}>
              {t('backToChapters')}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={chapter <= 1}
              onClick={() => router.push(`/bible/${code}/${chapter - 1}`)}
            >
              {t('prev')}
            </Button>
          </div>
          <div style={{ textAlign: 'center' }}>
            <ChapterOrnament />
            <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
              {bookName(code, lang)} {chapter}
            </h1>
            <p className="text-sm" style={{ color: tokens.textSecondary }}>
              {data.translation.name}
            </p>
          </div>
          <div style={{ justifySelf: 'end' }}>
            <Button
              variant="secondary"
              size="sm"
              disabled={chapter >= total}
              onClick={() => router.push(`/bible/${code}/${chapter + 1}`)}
            >
              {t('next')}
            </Button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr auto 1fr',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
          }}
        >
          <div style={{ justifySelf: 'start' }}>
            <Button
              variant="secondary"
              size="icon"
              style={{ borderRadius: '50%' }}
              onClick={() => changeSize(-2)}
              aria-label={t('fontSmaller')}
            >
              A−
            </Button>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleSpeak}
            disabled={typeof window === 'undefined' || !('speechSynthesis' in window)}
          >
            {speaking ? t('stopListen') : t('listen')}
          </Button>
          <div style={{ justifySelf: 'end' }}>
            <Button
              variant="secondary"
              size="icon"
              style={{ borderRadius: '50%' }}
              onClick={() => changeSize(2)}
              aria-label={t('fontBigger')}
            >
              A+
            </Button>
          </div>
        </div>

        {toast && (
          <p role="status" className="mb-3 text-sm" style={{ color: tokens.success }}>
            {toast}
          </p>
        )}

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
              className="mb-3 cursor-pointer px-2 py-1 transition-colors"
              style={{
                borderRadius: tokens.radiusButton,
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
