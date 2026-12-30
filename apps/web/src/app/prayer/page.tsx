'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Button, Card, EmptyState, useTheme } from '@put/ui';
import { listPrayers, removePrayer, type PrayerItem } from '@/lib/prayers';

function prayerHref(p: PrayerItem): string {
  return p.bookCode.startsWith('APOC:')
    ? `/books/${p.bookCode.slice(5)}/${p.chapter}`
    : `/bible/${p.bookCode}/${p.chapter}`;
}

export default function PrayerPage() {
  const { t } = useTranslation('common');
  const { tokens } = useTheme();
  const [items, setItems] = useState<PrayerItem[]>([]);
  useEffect(() => {
    setItems(listPrayers());
  }, []);

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-3">
        <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
          {t('prayerTitle')}
        </h1>
        {items.length === 0 ? (
          <EmptyState title={t('prayerTitle')} description={t('prayerEmpty')} />
        ) : (
          items.map((p) => (
            <Card key={p.id} elevation="elevated" padding="normal">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <div>
                  <Link
                    href={prayerHref(p)}
                    style={{
                      color: tokens.link,
                      fontWeight: 600,
                      textDecoration: 'none',
                      fontSize: 14,
                    }}
                  >
                    {p.reference}
                  </Link>
                  <p className="mt-1" style={{ color: tokens.text, lineHeight: 1.6 }}>
                    {p.text}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    removePrayer(p.id);
                    setItems(listPrayers());
                  }}
                >
                  {t('prayerRemove')}
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
