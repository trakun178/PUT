'use client';
import { useTranslation } from 'react-i18next';
import { EmptyState, useTheme } from '@put/ui';

export default function PrayerPage() {
  const { t } = useTranslation(['home', 'prayer']);
  const { tokens } = useTheme();
  return (
    <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
      <EmptyState title={t('prayer:title')} description={t('home:prayerHint')} />
    </main>
  );
}
