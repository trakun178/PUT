'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { LoadingState, ErrorState, useTheme } from '@put/ui';
import { fetchBooks, type BookInfo } from '@/lib/bible-api';
import { bookName } from '@/lib/book-names';

export default function BibleCatalogPage() {
  const { t, i18n } = useTranslation('bible');
  const { tokens } = useTheme();
  const lang = i18n.language === 'en' ? 'en' : 'ru';
  const [books, setBooks] = useState<BookInfo[] | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      setBooks(await fetchBooks());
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
        <ErrorState
          message={t('errors.load', { defaultValue: 'Не удалось загрузить книги' })}
          onRetry={() => void load()}
        />
      </main>
    );
  if (!books)
    return (
      <main className="min-h-screen" style={{ backgroundColor: tokens.background }}>
        <LoadingState message={t('loading', { defaultValue: 'Загрузка…' })} />
      </main>
    );

  const ot = books.filter((b) => b.testament === 'old');
  const nt = books.filter((b) => b.testament === 'new');
  const grid = (arr: BookInfo[]) =>
    arr.map((b) => (
      <Link
        key={b.canonicalCode}
        href={`/bible/${b.canonicalCode}`}
        className="block rounded-card p-3 transition-opacity hover:opacity-80"
        style={{
          backgroundColor: tokens.surface,
          border: `1px solid ${tokens.border}`,
          color: tokens.text,
        }}
      >
        <span className="font-medium">{bookName(b.canonicalCode, lang)}</span>
        <span className="ml-2 text-xs" style={{ color: tokens.textSecondary }}>
          {b.chapterCount} {t('chapters', { defaultValue: 'глав.' })}
        </span>
      </Link>
    ));

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <h1 className="mb-6 text-2xl font-bold" style={{ color: tokens.text }}>
        {t('title', { defaultValue: 'Библия' })}
      </h1>
      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
          {t('oldTestament', { defaultValue: 'Ветхий Завет' })}
        </h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">{grid(ot)}</div>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold" style={{ color: tokens.text }}>
          {t('newTestament', { defaultValue: 'Новый Завет' })}
        </h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">{grid(nt)}</div>
      </section>
    </main>
  );
}
