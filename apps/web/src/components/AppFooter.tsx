'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@put/ui';

export function AppFooter() {
  const { t } = useTranslation('common');
  const { tokens } = useTheme();
  return (
    <footer style={{ borderTop: `1px solid ${tokens.border}`, backgroundColor: tokens.surface }}>
      <div
        style={{
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '16px',
          maxWidth: 960,
          fontSize: 12,
          color: tokens.textSecondary,
        }}
      >
        <span>
          {t('appName')} — {t('tagline')}
        </span>
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          <Link href="/bible" style={{ color: tokens.link }}>
            {t('footerBible')}
          </Link>
          <Link href="/donate" style={{ color: tokens.link }}>
            {t('footerDonate')}
          </Link>
          <span>{t('footerNote')}</span>
          <span>v0.6 · MVP</span>
        </nav>
      </div>
    </footer>
  );
}
