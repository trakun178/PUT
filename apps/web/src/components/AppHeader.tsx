'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';
import { fetchTranslations, type TranslationInfo } from '@/lib/bible-api';
import { formatShortName, initialOf } from '@/lib/auth-api';
import {
  initJwFromStorage,
  initTranslationFromStorage,
  setJw,
  setTranslation,
  subscribeJw,
  subscribeTranslation,
} from '@/lib/translation-store';

export function AppHeader() {
  const { t, i18n } = useTranslation('common');
  const { tokens } = useTheme();
  const { user, status } = useAuth();
  const pathname = usePathname();
  const lang: 'ru' | 'en' = i18n.language === 'en' ? 'en' : 'ru';
  const inBible = (pathname ?? '').startsWith('/bible') || (pathname ?? '').startsWith('/books');
  const [translations, setTranslations] = useState<TranslationInfo[]>([]);
  const [current, setCurrent] = useState<string | null>(() => initTranslationFromStorage());
  const [jwOn, setJwOn] = useState<boolean>(() => initJwFromStorage());
  const [open, setOpen] = useState(false);

  const src =
    status === 'authed' && user
      ? (user.fullName ?? user.displayName ?? user.email ?? '').trim()
      : '';
  const name = src ? formatShortName(src, lang) : null;
  const initial = src ? initialOf(src, lang) : 'Г';

  useEffect(() => subscribeTranslation(setCurrent), []);
  useEffect(() => subscribeJw(setJwOn), []);
  useEffect(() => {
    if (inBible)
      void fetchTranslations()
        .then(setTranslations)
        .catch(() => {});
  }, [inBible]);
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  const link = { color: tokens.link, textDecoration: 'none', fontSize: 14 } as const;

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
        backgroundColor: tokens.surface,
        borderBottom: `1px solid ${tokens.border}`,
        boxShadow: tokens.shadowSm,
      }}
    >
      <div
        style={{
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          minHeight: 56,
          maxWidth: 960,
          padding: '8px 16px',
        }}
      >
        <Link
          href="/home"
          style={{ fontSize: 18, fontWeight: 700, color: tokens.text, textDecoration: 'none' }}
        >
          {t('appName')}
        </Link>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div className="hidden md:flex" style={{ alignItems: 'center', gap: 16 }}>
            <Link href="/bible" style={link}>
              {t('readBible')}
            </Link>
            <Link href="/search" style={link}>
              {t('search')}
            </Link>
            <Link href="/churches" style={link}>
              {t('churches')}
            </Link>
            <Link href="/donate" style={link}>
              {t('donate')}
            </Link>
            <Link
              href="/account"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8, ...link }}
            >
              {status === 'authed' && user ? (
                <>
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt=""
                      aria-hidden
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: `1px solid ${tokens.border}`,
                      }}
                    />
                  ) : (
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
                  )}
                  <span>{name}</span>
                </>
              ) : (
                <span>{t('footerAccount')}</span>
              )}
            </Link>
          </div>
          {inBible && (
            <div style={{ position: 'relative' }} onMouseDown={(e) => e.stopPropagation()}>
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {t('translationsLabel')}
              </Button>
              {open && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 8px)',
                    zIndex: 50,
                    minWidth: 240,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    padding: 10,
                    borderRadius: tokens.radiusCard,
                    backgroundColor: tokens.surface,
                    border: `1px solid ${tokens.border}`,
                    boxShadow: tokens.shadowMd,
                  }}
                >
                  {translations.map((tr) => (
                    <Button
                      key={tr.code}
                      size="sm"
                      variant={tr.code === current ? 'primary' : 'ghost'}
                      style={{ justifyContent: 'space-between' }}
                      onClick={() => {
                        setTranslation(tr.code);
                        setOpen(false);
                      }}
                    >
                      <span>{tr.name}</span>
                      <span style={{ opacity: 0.7, fontSize: 12 }}>
                        {tr.languageCode.toUpperCase()}
                      </span>
                    </Button>
                  ))}
                  <div style={{ height: 1, backgroundColor: tokens.border, margin: '4px 0' }} />
                  <Button
                    size="sm"
                    variant={jwOn ? 'primary' : 'secondary'}
                    aria-pressed={jwOn}
                    onClick={() => setJw(!jwOn)}
                  >
                    {t('jesusWords')}
                  </Button>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
