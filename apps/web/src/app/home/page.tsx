'use client';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, useTheme } from '@put/ui';
import { fetchChapter, fetchTranslations, type TranslationInfo } from '@/lib/bible-api';
import { fetchApocryphaBooks, type ApocryphaBookInfo } from '@/lib/apocrypha-api';
import { fetchChurches, type ChurchListItem } from '@/lib/churches-api';
import { bookName } from '@/lib/book-names';
import { ART_SCENES, DAILY_REFS, dayIndex } from '@/components/daily-verse';
import {
  IconBook,
  IconCap,
  IconChurch,
  IconLibrary,
  IconPlan,
  IconPrayer,
  IconVideo,
} from '@/components/icons';

interface Snap {
  text: string;
  book: string;
  chapter: number;
  verse: number;
}

const LIKE_KEY = 'put.home.verseLike';

function SceneArt({ index }: { index: number }) {
  const s = ART_SCENES[index % ART_SCENES.length];
  const gid = `sky${index}`;
  return (
    <svg
      viewBox="0 0 400 170"
      preserveAspectRatio="none"
      aria-hidden
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={s.sky[0]} />
          <stop offset="100%" stopColor={s.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="400" height="170" fill={`url(#${gid})`} />
      {s.stars && (
        <g fill="#FFFFFF" opacity="0.7">
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={i}
              cx={((i * 53) % 392) + 4}
              cy={((i * 29) % 80) + 6}
              r={i % 3 === 0 ? 1.4 : 0.9}
            />
          ))}
        </g>
      )}
      <circle cx={s.sunX} cy={s.sunY} r="20" fill={s.accent} opacity="0.9" />
      <path d="M0 132 C 70 104 150 148 230 118 S 350 140 400 116 L400 170 L0 170 Z" fill={s.hill} />
      <path
        d="M0 148 C 90 128 190 160 280 138 S 370 152 400 142 L400 170 L0 170 Z"
        fill={s.hill2}
        opacity="0.9"
      />
    </svg>
  );
}

export default function HomePage() {
  const { t, i18n } = useTranslation(['home', 'common', 'churches']);
  const { tokens } = useTheme();
  const router = useRouter();
  const lang = i18n.language === 'en' ? 'en' : 'ru';
  const [today, setToday] = useState('');
  const [greet, setGreet] = useState('greetingDay');
  const [verse, setVerse] = useState<Snap | null>(null);
  const [devo, setDevo] = useState<Snap | null>(null);
  const [translations, setTranslations] = useState<TranslationInfo[] | null>(null);
  const [apocBooks, setApocBooks] = useState<ApocryphaBookInfo[] | null>(null);
  const [churches, setChurches] = useState<ChurchListItem[] | null>(null);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const loc = lang === 'en' ? 'en-US' : 'ru-RU';
    setToday(new Date().toLocaleDateString(loc));
    const h = new Date().getHours();
    setGreet(h < 12 ? 'greetingMorning' : h < 18 ? 'greetingDay' : 'greetingEvening');
  }, [lang]);

  useEffect(() => {
    const tr = lang === 'en' ? 'WEB' : 'SYNOD';
    const load = async (offset: number): Promise<Snap | null> => {
      const ref = DAILY_REFS[dayIndex(offset)];
      try {
        const ch = await fetchChapter(ref.book, ref.chapter, tr);
        const v = ch.verses.find((x) => x.verseNumber === ref.verse);
        return v ? { text: v.text, book: ref.book, chapter: ref.chapter, verse: ref.verse } : null;
      } catch {
        return null;
      }
    };
    void load(0).then(setVerse);
    void load(1).then(setDevo);
  }, [lang]);

  useEffect(() => {
    void fetchTranslations()
      .then(setTranslations)
      .catch(() => setTranslations([]));
    void fetchApocryphaBooks()
      .then(setApocBooks)
      .catch(() => setApocBooks([]));
    void fetchChurches({})
      .then(setChurches)
      .catch(() => setChurches([]));
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LIKE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as { liked?: boolean; count?: number };
        setLiked(Boolean(p.liked));
        setLikes(Number(p.count) || 0);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (!note) return;
    const id = setTimeout(() => setNote(null), 2600);
    return () => clearTimeout(id);
  }, [note]);

  function toggleLike() {
    const nextLiked = !liked;
    const nextCount = Math.max(0, likes + (nextLiked ? 1 : -1));
    setLiked(nextLiked);
    setLikes(nextCount);
    try {
      window.localStorage.setItem(LIKE_KEY, JSON.stringify({ liked: nextLiked, count: nextCount }));
    } catch {
      /* ignore */
    }
  }

  async function shareVerse() {
    if (!verse) return;
    const text = `«${verse.text}» (${refLabel(verse)})`;
    const url = `${window.location.origin}/bible/${verse.book}/${verse.chapter}`;
    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        await navigator.share({ title: t('common:appName'), text, url });
        return;
      } catch {
        /* отменено */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote(t('home:shareCopied'));
    } catch {
      setNote(url);
    }
  }

  const refLabel = (s: Snap) => `${bookName(s.book, lang)} ${s.chapter}:${s.verse}`;
  const refl = DAILY_REFS[dayIndex(1)];

  const chip: CSSProperties = {
    fontSize: 12,
    padding: '4px 10px',
    borderRadius: 999,
    backgroundColor: tokens.background,
    border: `1px solid ${tokens.border}`,
    color: tokens.textSecondary,
  };
  const emojiBtn = (active: boolean): CSSProperties => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    height: 32,
    padding: '0 10px',
    borderRadius: 999,
    border: '1px solid rgba(255,255,255,0.35)',
    backgroundColor: active ? 'rgba(214,169,78,0.28)' : 'rgba(8,20,32,0.45)',
    color: '#F7F8FA',
    cursor: 'pointer',
  });
  const sceneLabel: CSSProperties = {
    fontSize: 13,
    fontWeight: 800,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#FFFFFF',
  };

  // Шапка карточки-витрины: на мобильной кнопка уезжает вниз и тянется на всю ширину.
  function cardHead(icon: ReactNode, title: string, hint: string, action: ReactNode) {
    return (
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-1 items-center gap-3">
          <span style={{ color: tokens.primary, display: 'inline-flex' }}>{icon}</span>
          <div>
            <p style={{ fontWeight: 600, color: tokens.text }}>{title}</p>
            <p style={{ fontSize: 13, color: tokens.textSecondary }}>{hint}</p>
          </div>
        </div>
        <div className="w-full md:w-auto">{action}</div>
      </div>
    );
  }

  const soonRows: Array<{ icon: ReactNode; title: string }> = [
    { icon: <IconCap />, title: t('home:tileLessons') },
    { icon: <IconPlan />, title: t('home:tilePlans') },
    { icon: <IconVideo />, title: t('home:tileVideos') },
  ];

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
        <header>
          <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
            {t(`home:${greet}`)}
          </h1>
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {today ? t('home:todayDate', { date: today }) : ''}
          </p>
        </header>

        {/* Стих дня: заголовок сверху и жирнее, эмодзи-действия внизу */}
        <Card
          elevation="elevated"
          padding="none"
          style={{ position: 'relative', overflow: 'hidden', minHeight: 220 }}
        >
          <SceneArt index={dayIndex()} />
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              minHeight: 220,
              padding: '14px 18px',
              background:
                'linear-gradient(180deg, rgba(8,20,32,0.55) 0%, rgba(8,20,32,0.30) 45%, rgba(8,20,32,0.82) 100%)',
            }}
          >
            <span style={sceneLabel}>{t('home:verseOfDay')}</span>
            <p
              style={{
                color: '#FFFFFF',
                fontSize: 17,
                lineHeight: 1.7,
                fontFamily: "'Charis SIL', Georgia, serif",
              }}
            >
              {verse?.text ?? t('home:verseText')}
            </p>
            <div
              style={{
                marginTop: 'auto',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span style={{ color: '#D6A94E', fontSize: 13, fontWeight: 600 }}>
                {verse ? refLabel(verse) : 'John 3:16'}
              </span>
              {verse && (
                <Link
                  href={`/bible/${verse.book}/${verse.chapter}`}
                  style={{ color: '#F7F8FA', fontSize: 13 }}
                >
                  {t('home:verseContext')}
                </Link>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={toggleLike}
                aria-pressed={liked}
                aria-label={t('home:like')}
                title={t('home:like')}
                style={emojiBtn(liked)}
              >
                <span aria-hidden>{liked ? '❤️' : '🤍'}</span>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{likes}</span>
              </button>
              <button
                type="button"
                onClick={() => setNote(t('home:commentSoon'))}
                aria-label={t('home:comment')}
                title={t('home:comment')}
                style={emojiBtn(false)}
              >
                <span aria-hidden>💬</span>
              </button>
              <button
                type="button"
                onClick={() => void shareVerse()}
                aria-label={t('home:share')}
                title={t('home:share')}
                style={emojiBtn(false)}
              >
                <span aria-hidden>📤</span>
              </button>
              {note && (
                <span role="status" style={{ fontSize: 11, color: '#F7F8FA' }}>
                  {note}
                </span>
              )}
            </div>
          </div>
        </Card>

        {/* Размышление дня: заголовок сверху и жирнее */}
        <Card
          elevation="elevated"
          padding="none"
          style={{ position: 'relative', overflow: 'hidden', minHeight: 180 }}
        >
          <SceneArt index={dayIndex(1) + 3} />
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              minHeight: 180,
              padding: '14px 18px',
              background:
                'linear-gradient(180deg, rgba(8,20,32,0.55) 0%, rgba(8,20,32,0.30) 45%, rgba(8,20,32,0.82) 100%)',
            }}
          >
            <span style={sceneLabel}>{t('home:devotionalToday')}</span>
            <p style={{ color: '#FFFFFF', fontSize: 15, lineHeight: 1.7 }}>
              {devo?.text ?? t('home:devotionalSoon')}
            </p>
            <p style={{ color: '#E8EEF5', fontSize: 13, fontStyle: 'italic' }}>
              {lang === 'en' ? refl.reflEn : refl.reflRu}
            </p>
            <span style={{ marginTop: 'auto', color: '#D6A94E', fontSize: 13, fontWeight: 600 }}>
              {devo ? refLabel(devo) : ''}
            </span>
          </div>
        </Card>

        <Card elevation="elevated" padding="normal">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex flex-1 items-center gap-3">
              <span style={{ color: tokens.accent, display: 'inline-flex' }}>
                <IconPrayer width={28} height={28} />
              </span>
              <div>
                <p style={{ fontWeight: 600, color: tokens.text }}>{t('home:startPrayer')}</p>
                <p style={{ fontSize: 13, color: tokens.textSecondary }}>
                  {t('home:startPrayerHint')}
                </p>
              </div>
            </div>
            <div className="w-full md:w-auto">
              <Button size="sm" className="w-full md:w-auto" onClick={() => router.push('/prayer')}>
                {t('home:startPrayer')}
              </Button>
            </div>
          </div>
        </Card>

        <Card elevation="elevated" padding="normal">
          {cardHead(
            <IconBook width={28} height={28} />,
            t('home:tileBible'),
            t('home:bibleHint'),
            <Button size="sm" className="w-full md:w-auto" onClick={() => router.push('/bible')}>
              {t('home:read')}
            </Button>,
          )}
          {translations && translations.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {translations.map((tr) => (
                <span key={tr.code} style={chip}>
                  {tr.name} · {tr.languageCode.toUpperCase()}
                </span>
              ))}
            </div>
          )}
        </Card>

        <Card elevation="elevated" padding="normal">
          {cardHead(
            <IconLibrary width={28} height={28} />,
            t('home:tileBooks'),
            t('home:booksHint'),
            <Button size="sm" className="w-full md:w-auto" onClick={() => router.push('/books')}>
              {t('home:open')}
            </Button>,
          )}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {apocBooks && apocBooks.length > 0 ? (
              apocBooks.slice(0, 3).map((b) => (
                <span key={b.code} style={chip}>
                  {b.titleText}
                </span>
              ))
            ) : (
              <span style={{ fontSize: 12, color: tokens.textSecondary }}>
                {t('home:noBooksYet')}
              </span>
            )}
          </div>
        </Card>

        <Card elevation="elevated" padding="normal">
          {cardHead(
            <IconChurch width={28} height={28} />,
            t('common:churches'),
            t('home:churchesHint'),
            <Button size="sm" className="w-full md:w-auto" onClick={() => router.push('/churches')}>
              {t('home:find')}
            </Button>,
          )}
          {churches && churches.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              {churches.slice(0, 2).map((c) => (
                <Link
                  key={c.id}
                  href={`/churches/${c.id}`}
                  style={{
                    textDecoration: 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    fontSize: 13,
                    color: tokens.text,
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{c.name}</span>
                  <span style={{ color: tokens.textSecondary }}>
                    {c.city} · {c.memberCount} {t('churches:membersShort')}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p style={{ marginTop: 12, fontSize: 12, color: tokens.textSecondary }}>
              {t('home:noChurchesYet')}
            </p>
          )}
        </Card>

        {soonRows.map((r) => (
          <Card key={r.title} elevation="elevated" padding="compact">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: tokens.text }}>
              <span style={{ color: tokens.textSecondary, display: 'inline-flex' }}>{r.icon}</span>
              <span style={{ flex: 1, fontWeight: 600 }}>{r.title}</span>
              <span style={chip}>{t('home:soonBadge')}</span>
            </div>
          </Card>
        ))}
      </div>
    </main>
  );
}
