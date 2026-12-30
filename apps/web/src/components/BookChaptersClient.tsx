'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, LoadingState, ErrorState, useTheme } from '@put/ui';
import { fetchBooks, type BookInfo } from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';

export function BookChaptersClient() {
  const params = useParams<{ book: string }>();
  const code = (params.book ?? '').toUpperCase();
  const router = useRouter();
  const { t, i18n } = useTranslation('bible');
  const { tokens } = useTheme();
  const lang = i18n.language === 'en' ? 'en' : 'ru';
  const [book, setBook] = useState<BookInfo | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      const all = await fetchBooks();
      setBook(all.find((b) => b.canonicalCode === code) ?? null);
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

  const chapters = Array.from({ length: book.chapterCount }, (_, i) => i + 1);
  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        <div style={{ marginBottom: 12 }}>
          <Button variant="secondary" size="sm" onClick={() => router.push('/bible')}>
            {t('backToCatalog')}
          </Button>
        </div>
        <h1 className="mb-6 text-2xl font-bold" style={{ color: tokens.text }}>
          {bookName(code, lang)}
        </h1>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
            gap: 8,
          }}
        >
          {chapters.map((n) => (
            <Link
              key={n}
              href={`/bible/${code}/${n}`}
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
