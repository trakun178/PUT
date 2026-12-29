'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { LoadingState, ErrorState, useTheme } from '@put/ui';
import { fetchBooks, type BookInfo } from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';

export function BookChaptersClient() {
  const params = useParams<{ book: string }>();
  const code = (params.book ?? '').toUpperCase();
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
        <ErrorState
          message={t('errors.load', { defaultValue: 'Ошибка загрузки' })}
          onRetry={() => void load()}
        />
      </main>
    );
  if (!book)
    return (
      <main className="min-h-screen" style={{ backgroundColor: tokens.background }}>
        <LoadingState message={t('loading', { defaultValue: 'Загрузка…' })} />
      </main>
    );

  const chapters = Array.from({ length: book.chapterCount }, (_, i) => i + 1);
  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <Link href="/bible" className="text-sm" style={{ color: tokens.link }}>
        {t('backToCatalog', { defaultValue: '← Все книги' })}
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold" style={{ color: tokens.text }}>
        {bookName(code, lang)}
      </h1>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8">
        {chapters.map((n) => (
          <Link
            key={n}
            href={`/bible/${code}/${n}`}
            className="flex h-11 items-center justify-center rounded-button font-medium transition-opacity hover:opacity-80"
            style={{
              backgroundColor: tokens.surface,
              border: `1px solid ${tokens.border}`,
              color: tokens.text,
            }}
          >
            {n}
          </Link>
        ))}
      </div>
    </main>
  );
}
