'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { SegmentedControl, useTheme, type SegmentOption } from '@put/ui';
import { useAuth } from '@/lib/auth-context';
import { fetchTranslations, type TranslationInfo } from '@/lib/bible-api';
import {
  initTranslationFromStorage,
  setTranslation,
  subscribeTranslation,
} from '@/lib/translation-store';

export function AppHeader() {
  const { t } = useTranslation(['common', 'profile']);
  const { tokens } = useTheme();
  const { user, status } = useAuth();
  const pathname = usePathname();
  const inBible = (pathname ?? '').startsWith('/bible');
  const [translations, setTranslations] = useState<TranslationInfo[]>([]);
  const [current, setCurrent] = useState<string | null>(() => initTranslationFromStorage());
  const initial = (user?.displayName ?? user?.email ?? 'Я').charAt(0).toUpperCase();

  useEffect(() => subscribeTranslation(setCurrent), []);
  useEffect(() => {
    if (inBible)
      void fetchTranslations()
        .then(setTranslations)
        .catch(() => {});
  }, [inBible]);

  const opts: SegmentOption<string>[] = translations.map((tr) => ({
    value: tr.code,
    label: tr.abbreviation || tr.name,
  }));

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        backgroundColor: tokens.surface,
        borderBottom: `1px solid ${tokens.border}`,
      }}
    >
      <div
        style={{
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          height: 56,
          maxWidth: 960,
          padding: '0 16px',
        }}
      >
        <Link
          href="/home"
          style={{ fontSize: 18, fontWeight: 700, color: tokens.text, textDecoration: 'none' }}
        >
          {t('common:appName')}
        </Link>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 14 }}>
          {inBible && opts.length > 1 && (
            <SegmentedControl
              options={opts}
              value={current ?? ''}
              onChange={(v) => setTranslation(v)}
              ariaLabel={t('common:translationsLabel')}
            />
          )}
          <Link href="/donate" style={{ color: tokens.link }}>
            {t('common:donate')}
          </Link>
          <Link
            href="/account"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              color: tokens.link,
              textDecoration: 'none',
            }}
          >
            {status === 'authed' && user ? (
              <>
                <span
                  aria-hidden
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: tokens.primary,
                    color: tokens.primaryText,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {initial}
                </span>
                <span>
                  {t('profile:myAccount')} {t('common:youLabel')}
                </span>
              </>
            ) : (
              <span>{t('profile:myAccount')}</span>
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
