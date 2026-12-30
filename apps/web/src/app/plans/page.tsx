'use client';
import { useTranslation } from 'react-i18next';
import { EmptyState, useTheme } from '@put/ui';

export default function PlansPage() {
  const { t } = useTranslation('home');
  const { tokens } = useTheme();
  return (
    <main className="min-h-screen p-4" style={{ backgroundColor: tokens.background }}>
      <EmptyState title={t('tilePlans')} description={t('plansHint')} />
    </main>
  );
}
