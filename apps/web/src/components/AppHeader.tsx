'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';
import { fetchTranslations, type TranslationInfo } from '@/lib/bible-api';
import { formatShortName, initialOf } from '@/lib/auth-api';
import { SECTION_ICONS } from '@/components/icons';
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
  const { user, status, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const lang: 'ru' | 'en' = i18n.language === 'en' ? 'en' : 'ru';
  const inBible = (pathname ?? '').startsWith('/bible') || (pathname ?? '').startsWith('/books');
  const [translations, setTranslations] = useState<TranslationInfo[]>([]);
  const [current, setCurrent] = useState<string | null>(() => initTranslationFromStorage());
  const [jwOn, setJwOn] = useState<boolean>(() => initJwFromStorage());
  const [openTr, setOpenTr] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const trRef = useRef<HTMLDivElement | null>(null);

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
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(false);
      if (trRef.current && !trRef.current.contains(e.target as Node)) setOpenTr(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, []);

  const link = { color: tokens.link, textDecoration: 'none', fontSize: 14 } as const;
  const menuItem = {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '9px 10px',
    borderRadius: tokens.radiusButton,
    fontSize: 14,
    color: tokens.text,
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    textDecoration: 'none',
    width: '100%',
    textAlign: 'left',
  } as const;
  const IcoProfile = SECTION_ICONS.profile;
  const IcoSettings = SECTION_ICONS.settings;
  const IcoBook = SECTION_ICONS.bible;
  const IcoSearch = SECTION_ICONS.search;
  const IcoChurch = SECTION_ICONS.churches;
  const IcoDonate = SECTION_ICONS.donate;
  const IcoLogout = SECTION_ICONS.logout;

  function go(href: string) {
    setOpenMenu(false);
    router.push(href);
  }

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
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          minHeight: 56,
          width: '100%',
          padding: '8px 16px',
        }}
      >
        <Link
          href="/home"
          style={{ fontSize: 18, fontWeight: 700, color: tokens.text, textDecoration: 'none' }}
        >
          {t('appName')}
        </Link>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {inBible && (
            <div ref={trRef} style={{ position: 'relative' }}>
              <Button
                variant="secondary"
                size="sm"
                aria-expanded={openTr}
                onClick={() => setOpenTr((v) => !v)}
              >
                {t('translationsLabel')}
              </Button>
              {openTr && (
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
                        setOpenTr(false);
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

          {/* Аватар: всё меню приложения (разделы, донат, выход) */}
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setOpenMenu((v) => !v)}
              aria-expanded={openMenu}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: tokens.link,
                fontSize: 14,
              }}
            >
              {status === 'authed' && user ? (
                user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt=""
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: `1px solid ${tokens.border}`,
                    }}
                  />
                ) : (
                  <span
                    aria-hidden
                    style={{
                      width: 30,
                      height: 30,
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
                )
              ) : (
                <span
                  aria-hidden
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    backgroundColor: tokens.background,
                    border: `1px solid ${tokens.border}`,
                    color: tokens.textSecondary,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IcoProfile width={18} height={18} />
                </span>
              )}
              <span className="hidden md:inline">{name ?? t('footerAccount')}</span>
            </button>

            {openMenu && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 'calc(100% + 8px)',
                  zIndex: 50,
                  minWidth: 250,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  padding: 8,
                  borderRadius: tokens.radiusCard,
                  backgroundColor: tokens.surface,
                  border: `1px solid ${tokens.border}`,
                  boxShadow: tokens.shadowMd,
                }}
              >
                {status === 'authed' && user && (
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px' }}
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt=""
                        style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span
                        aria-hidden
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: '50%',
                          backgroundColor: tokens.primary,
                          color: tokens.primaryText,
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 700,
                        }}
                      >
                        {initial}
                      </span>
                    )}
                    <div>
                      <p style={{ fontWeight: 600, color: tokens.text, fontSize: 14 }}>{name}</p>
                      <p style={{ color: tokens.textSecondary, fontSize: 12 }}>{user.email}</p>
                    </div>
                  </div>
                )}
                <div style={{ height: 1, backgroundColor: tokens.border, margin: '4px 0' }} />
                {status === 'authed' ? (
                  <>
                    <button type="button" style={menuItem} onClick={() => go('/account')}>
                      <IcoProfile width={18} height={18} />
                      {t('menuProfile')}
                    </button>
                    <button type="button" style={menuItem} onClick={() => go('/account/settings')}>
                      <IcoSettings width={18} height={18} />
                      {t('menuSettings')}
                    </button>
                  </>
                ) : (
                  <>
                    <button type="button" style={menuItem} onClick={() => go('/signin')}>
                      <IcoProfile width={18} height={18} />
                      {t('menuSignIn')}
                    </button>
                    <button type="button" style={menuItem} onClick={() => go('/signup')}>
                      <IcoProfile width={18} height={18} />
                      {t('menuRegister')}
                    </button>
                  </>
                )}
                <div style={{ height: 1, backgroundColor: tokens.border, margin: '4px 0' }} />
                <button type="button" style={menuItem} onClick={() => go('/bible')}>
                  <IcoBook width={18} height={18} />
                  {t('readBible')}
                </button>
                <button type="button" style={menuItem} onClick={() => go('/search')}>
                  <IcoSearch width={18} height={18} />
                  {t('search')}
                </button>
                <button type="button" style={menuItem} onClick={() => go('/churches')}>
                  <IcoChurch width={18} height={18} />
                  {t('churches')}
                </button>
                <button type="button" style={menuItem} onClick={() => go('/donate')}>
                  <IcoDonate width={18} height={18} />
                  {t('donate')}
                </button>
                {status === 'authed' && (
                  <>
                    <div style={{ height: 1, backgroundColor: tokens.border, margin: '4px 0' }} />
                    <button
                      type="button"
                      style={{ ...menuItem, color: tokens.danger }}
                      onClick={() => {
                        setOpenMenu(false);
                        void signOut();
                      }}
                    >
                      <IcoLogout width={18} height={18} />
                      {t('menuLogout')}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
