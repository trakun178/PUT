'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, LoadingState, ErrorState, useTheme } from '@put/ui';
import {
  fetchApocryphaBooks,
  fetchApocryphaChapter,
  type ApocryphaChapterData,
} from '@/lib/apocrypha-api';

export function ApocryphaChaptersClient() {
  const params = useParams<{ code: string }>();
  const code = (params.code ?? '').toUpperCase();
  const router = useRouter();
  const { t } = useTranslation('bible');
  const { tokens } = useTheme();
  const [book, setBook] = useState<{ titleText: string; chapterCount: number } | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      const list = await fetchApocryphaBooks();
      setBook(list.find((b) => b.code === code) ?? null);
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

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
        <div style={{ marginBottom: 12 }}>
          <Button variant="secondary" size="sm" onClick={() => router.push('/books')}>
            {t('backToBooks')}
          </Button>
        </div>
        <h1 className="mb-6 text-2xl font-bold" style={{ color: tokens.text }}>
          {book.titleText}
        </h1>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))',
            gap: 8,
          }}
        >
          {Array.from({ length: book.chapterCount }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={`/books/${code}/${n}`}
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

export function ApocryphaReaderClient() {
  const params = useParams<{ code: string; chapter: string }>();
  const code = (params.code ?? '').toUpperCase();
  const chapter = Number(params.chapter) || 1;
  const router = useRouter();
  const { t } = useTranslation('bible');
  const { tokens } = useTheme();
  const [data, setData] = useState<ApocryphaChapterData | null>(null);
  const [err, setErr] = useState(false);

  const load = useCallback(async () => {
    setErr(false);
    try {
      setData(await fetchApocryphaChapter(code, chapter));
    } catch {
      setErr(true);
    }
  }, [code, chapter]);
  useEffect(() => {
    void load();
  }, [load]);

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

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[720px]">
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
            <Button variant="secondary" size="sm" onClick={() => router.push(`/books/${code}`)}>
              {t('backToChapters')}
            </Button>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: tokens.text, textAlign: 'center' }}>
            {data.book.titleText} {chapter}
          </h1>
          <div style={{ justifySelf: 'end' }} />
        </div>

        <Card
          elevation="elevated"
          padding="compact"
          style={{ marginBottom: 16, borderLeft: `4px solid ${tokens.accent}` }}
        >
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {t('apocryphaBanner')}
          </p>
        </Card>

        <article style={{ fontSize: 18, lineHeight: 1.7, color: tokens.text }}>
          {data.verses.map((v) => (
            <p key={v.verseNumber} className="mb-3">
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
          {t('apocryphaSource')}
        </footer>
      </div>
    </main>
  );
}
