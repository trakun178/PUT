'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Card, LoadingState, ErrorState, EmptyState, useTheme } from '@put/ui';
import { fetchApocryphaBooks, type ApocryphaBookInfo } from '@/lib/apocrypha-api';

export default function BooksPage() {
  const { t } = useTranslation('bible');
  const { tokens } = useTheme();
  const [books, setBooks] = useState<ApocryphaBookInfo[] | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      setBooks(await fetchApocryphaBooks());
    } catch {
      setErr(true);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  if (err)
    return (
      <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
        <ErrorState message={t('errors.load')} onRetry={() => void load()} />
      </main>
    );

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-3">
        <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
          {t('apocryphaTitle')}
        </h1>
        <Card
          elevation="elevated"
          padding="compact"
          style={{ borderLeft: `4px solid ${tokens.accent}` }}
        >
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {t('apocryphaBanner')}
          </p>
        </Card>
        {!books && <LoadingState message={t('loading')} />}
        {books && books.length === 0 && <EmptyState title={t('apocryphaEmpty')} />}
        {books &&
          books.length > 0 &&
          books.map((b) => (
            <Card key={b.code} elevation="elevated" padding="compact">
              <Link
                href={`/books/${b.code}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textDecoration: 'none',
                  color: tokens.text,
                }}
              >
                <span style={{ fontWeight: 600 }}>{b.titleText}</span>
                <span style={{ fontSize: 12, color: tokens.textSecondary }}>
                  {b.chapterCount} {t('chapters')}
                </span>
              </Link>
            </Card>
          ))}
      </div>
    </main>
  );
}
