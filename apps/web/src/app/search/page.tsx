'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Card, EmptyState, LoadingState, useTheme } from '@put/ui';
import { fetchSearch, type VerseSearchResult } from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';

export default function SearchPage() {
  const { t, i18n } = useTranslation('common');
  const { tokens } = useTheme();
  const lang = i18n.language === 'en' ? 'en' : 'ru';
  const [q, setQ] = useState('');
  const [allLangs, setAllLangs] = useState(false);
  const [verses, setVerses] = useState<VerseSearchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const query = q.trim().toLowerCase();

  const sections =
    query.length >= 2
      ? [
          { href: '/bible', label: t('footerBible') },
          { href: '/books', label: t('booksSection') },
          { href: '/churches', label: t('churches') },
          { href: '/prayer', label: t('prayerSection') },
          { href: '/work', label: t('footerWork') },
          { href: '/donate', label: t('donate') },
          { href: '/account', label: t('footerAccount') },
        ].filter((s) => s.label.toLowerCase().includes(query))
      : [];

  useEffect(() => {
    if (query.length < 2) {
      setVerses(null);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      fetchSearch(q.trim(), { lang: allLangs ? undefined : lang })
        .then((r) => setVerses(r))
        .catch(() => setVerses([]))
        .finally(() => setLoading(false));
    }, 350);
    return () => clearTimeout(timer);
  }, [query, q, allLangs, lang]);

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
        <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
          {t('search')}
        </h1>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="w-full outline-none"
          style={{
            height: 48,
            padding: '0 16px',
            fontSize: 16,
            backgroundColor: tokens.surface,
            color: tokens.text,
            border: `1px solid ${tokens.border}`,
            borderRadius: tokens.radiusButton,
            boxShadow: tokens.shadowSm,
          }}
        />
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            color: tokens.textSecondary,
          }}
        >
          <input
            type="checkbox"
            checked={allLangs}
            onChange={(e) => setAllLangs(e.target.checked)}
          />
          {t('searchAllLangs')}
        </label>
        {query.length < 2 && (
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {t('searchHint')}
          </p>
        )}

        {sections.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold" style={{ color: tokens.textSecondary }}>
              {t('searchSections')}
            </h2>
            <div className="flex flex-col gap-2">
              {sections.map((s) => (
                <Card key={s.href} elevation="elevated" padding="compact">
                  <Link
                    href={s.href}
                    style={{ color: tokens.text, textDecoration: 'none', fontWeight: 600 }}
                  >
                    {s.label}
                  </Link>
                </Card>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-2 text-sm font-semibold" style={{ color: tokens.textSecondary }}>
            {t('searchVerses')}
          </h2>
          {loading && <LoadingState message={t('states.loading')} />}
          {!loading && verses && verses.length === 0 && <EmptyState title={t('searchNoResults')} />}
          {!loading && verses && verses.length > 0 && (
            <div className="flex flex-col gap-2">
              {verses.map((v) => (
                <Card
                  key={`${v.translationCode}-${v.bookCode}-${v.chapterNumber}-${v.verseNumber}`}
                  elevation="elevated"
                  padding="compact"
                >
                  <Link
                    href={`/bible/${v.bookCode}/${v.chapterNumber}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <p className="text-sm" style={{ color: tokens.text }}>
                      {v.text}
                    </p>
                    <p className="mt-1 text-xs" style={{ color: tokens.link }}>
                      {bookName(v.bookCode, lang)} {v.chapterNumber}:{v.verseNumber} ·{' '}
                      {v.translationCode}
                    </p>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
