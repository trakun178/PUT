'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@put/ui';

export function AppFooter() {
  const { t } = useTranslation('common');
  const { tokens } = useTheme();
  const link = { color: tokens.link, textDecoration: 'none', fontSize: 12 } as const;
  return (
    <footer
      style={{
        borderTop: `1px solid ${tokens.border}`,
        backgroundColor: tokens.surface,
        boxShadow: tokens.shadowSm,
      }}
    >
      <div
        style={{
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: 16,
          maxWidth: 960,
        }}
      >
        <span style={{ fontSize: 12, color: tokens.textSecondary }}>
          {t('appName')} — {t('tagline')}
        </span>
        <nav style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <Link href="/bible" style={link}>
            {t('footerBible')}
          </Link>
          <Link href="/churches" style={link}>
            {t('churches')}
          </Link>
          <Link href="/donate" style={link}>
            {t('footerDonate')}
          </Link>
          <Link href="/account" style={link}>
            {t('footerAccount')}
          </Link>
          <Link href="/work" style={link}>
            {t('footerWork')}
          </Link>
          <span style={{ fontSize: 12, color: tokens.textSecondary }}>{t('footerNote')}</span>
          <span style={{ fontSize: 12, color: tokens.textSecondary }}>v0.7 · MVP</span>
        </nav>
      </div>
    </footer>
  );
}
