'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, useTheme } from '@put/ui';
import { fetchChapter } from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';
import { ART_SCENES, DAILY_REFS, dayIndex } from '@/components/daily-verse';
import {
  IconBook,
  IconCap,
  IconChevron,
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
  const { t, i18n } = useTranslation(['home', 'common']);
  const { tokens } = useTheme();
  const router = useRouter();
  const lang = i18n.language === 'en' ? 'en' : 'ru';
  const [today, setToday] = useState('');
  const [greet, setGreet] = useState('greetingDay');
  const [verse, setVerse] = useState<Snap | null>(null);
  const [devo, setDevo] = useState<Snap | null>(null);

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

  const refLabel = (s: Snap) => `${bookName(s.book, lang)} ${s.chapter}:${s.verse}`;
  const refl = DAILY_REFS[dayIndex(1)];

  const rows: Array<{ icon: React.ReactNode; title: string; href?: string }> = [
    { icon: <IconBook />, title: t('home:tileBible'), href: '/bible' },
    { icon: <IconLibrary />, title: t('home:tileBooks'), href: '/books' },
    { icon: <IconCap />, title: t('home:tileLessons') },
    { icon: <IconPlan />, title: t('home:tilePlans') },
    { icon: <IconVideo />, title: t('home:tileVideos') },
    { icon: <IconChurch />, title: t('common:churches'), href: '/churches' },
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

        {/* Лента карточек: стих дня → размышление → молитва → разделы */}
        <Card
          elevation="elevated"
          padding="none"
          style={{ position: 'relative', overflow: 'hidden', minHeight: 190 }}
        >
          <SceneArt index={dayIndex()} />
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              justifyContent: 'flex-end',
              minHeight: 190,
              padding: '18px 18px 16px',
              background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(8,20,32,0.78) 100%)',
            }}
          >
            <span
              style={{
                fontSize: 12,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: '#F7F8FA',
                opacity: 0.85,
              }}
            >
              {t('home:verseOfDay')}
            </span>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
          </div>
        </Card>

        <Card
          elevation="elevated"
          padding="none"
          style={{ position: 'relative', overflow: 'hidden', minHeight: 170 }}
        >
          <SceneArt index={dayIndex(1) + 3} />
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              justifyContent: 'flex-end',
              minHeight: 170,
              padding: '18px 18px 16px',
              background: 'linear-gradient(180deg, rgba(0,0,0,0) 30%, rgba(8,20,32,0.78) 100%)',
            }}
          >
            <span
              style={{
                fontSize: 12,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: '#F7F8FA',
                opacity: 0.85,
              }}
            >
              {t('home:devotionalToday')}
            </span>
            <p style={{ color: '#FFFFFF', fontSize: 15, lineHeight: 1.7 }}>
              {devo?.text ?? t('home:devotionalSoon')}
            </p>
            <p style={{ color: '#E8EEF5', fontSize: 13, fontStyle: 'italic' }}>
              {lang === 'en' ? refl.reflEn : refl.reflRu}
            </p>
            {devo && (
              <span style={{ color: '#D6A94E', fontSize: 13, fontWeight: 600 }}>
                {refLabel(devo)}
              </span>
            )}
          </div>
        </Card>

        <Card elevation="elevated" padding="normal">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: tokens.accent }}>
              <IconPrayer width={28} height={28} />
            </span>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 600, color: tokens.text }}>{t('home:startPrayer')}</p>
              <p style={{ fontSize: 13, color: tokens.textSecondary }}>
                {t('home:startPrayerHint')}
              </p>
            </div>
            <Button size="sm" onClick={() => router.push('/prayer')}>
              {t('home:startPrayer')}
            </Button>
          </div>
        </Card>

        {rows.map((r) => (
          <Card key={r.title} elevation="elevated" padding="compact">
            {r.href ? (
              <Link
                href={r.href}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textDecoration: 'none',
                  color: tokens.text,
                }}
              >
                <span style={{ color: tokens.primary, display: 'inline-flex' }}>{r.icon}</span>
                <span style={{ flex: 1, fontWeight: 600 }}>{r.title}</span>
                <IconChevron width={18} height={18} style={{ color: tokens.textSecondary }} />
              </Link>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: tokens.text }}>
                <span style={{ color: tokens.textSecondary, display: 'inline-flex' }}>
                  {r.icon}
                </span>
                <span style={{ flex: 1, fontWeight: 600 }}>{r.title}</span>
                <span
                  style={{
                    fontSize: 11,
                    padding: '2px 10px',
                    borderRadius: 999,
                    backgroundColor: tokens.background,
                    color: tokens.textSecondary,
                    border: `1px solid ${tokens.border}`,
                  }}
                >
                  {t('home:soonBadge')}
                </span>
              </div>
            )}
          </Card>
        ))}
      </div>
    </main>
  );
}
