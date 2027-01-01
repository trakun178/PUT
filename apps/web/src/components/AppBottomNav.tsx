'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';
import { formatShortName, initialOf } from '@/lib/auth-api';
import { SECTION_ICONS, type SectionIconKey } from '@/components/icons';

/** Мобильная навигация: Дом, Библия, Планы, Поиск + аватар с листом меню. */
export function AppBottomNav() {
  const { t, i18n } = useTranslation(['common', 'profile']);
  const { tokens } = useTheme();
  const { user, status, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname() ?? '';
  const lang: 'ru' | 'en' = i18n.language === 'en' ? 'en' : 'ru';
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement | null>(null);

  const src =
    status === 'authed' && user
      ? (user.fullName ?? user.displayName ?? user.email ?? '').trim()
      : '';
  const tabName = src ? formatShortName(src, lang) : null;
  const initial = src ? initialOf(src, lang) : 'Г';

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [open]);

  const itemStyle = (active: boolean) =>
    ({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      padding: '8px 4px 10px',
      minHeight: 56,
      textDecoration: 'none',
      color: active ? tokens.primary : tokens.textSecondary,
      fontSize: 11,
      fontWeight: active ? 700 : 500,
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
    }) as const;
  const labelStyle = {
    maxWidth: 72,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  } as const;

  const tabs: Array<{ key: SectionIconKey; href: string; label: string; active: boolean }> = [
    {
      key: 'home',
      href: '/home',
      label: t('common:navHome'),
      active: pathname === '/' || pathname.startsWith('/home'),
    },
    {
      key: 'bible',
      href: '/bible',
      label: t('common:navBible'),
      active: pathname.startsWith('/bible') || pathname.startsWith('/books'),
    },
    {
      key: 'plans',
      href: '/plans',
      label: t('common:navPlans'),
      active: pathname.startsWith('/plans'),
    },
    {
      key: 'search',
      href: '/search',
      label: t('common:navSearch'),
      active: pathname.startsWith('/search'),
    },
  ];

  const sheetItem = {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '11px 12px',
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

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  const IcoProfile = SECTION_ICONS.profile;
  const IcoSettings = SECTION_ICONS.settings;
  const IcoBook = SECTION_ICONS.bible;
  const IcoSearch = SECTION_ICONS.search;
  const IcoChurch = SECTION_ICONS.churches;
  const IcoDonate = SECTION_ICONS.donate;
  const IcoLogout = SECTION_ICONS.logout;

  return (
    <>
      {open && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 46, backgroundColor: 'rgba(0,0,0,0.45)' }}
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}
      {open && (
        <div
          ref={sheetRef}
          style={{
            position: 'fixed',
            left: 8,
            right: 8,
            bottom: 68,
            zIndex: 47,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            padding: 8,
            borderRadius: tokens.radiusCard,
            backgroundColor: tokens.surface,
            border: `1px solid ${tokens.border}`,
            boxShadow: tokens.shadowMd,
            maxHeight: '70vh',
            overflowY: 'auto',
          }}
        >
          {status === 'authed' ? (
            <>
              <button type="button" style={sheetItem} onClick={() => go('/account')}>
                <IcoProfile width={18} height={18} />
                {t('common:menuProfile')}
              </button>
              <button type="button" style={sheetItem} onClick={() => go('/account/settings')}>
                <IcoSettings width={18} height={18} />
                {t('common:menuSettings')}
              </button>
            </>
          ) : (
            <>
              <button type="button" style={sheetItem} onClick={() => go('/signin')}>
                <IcoProfile width={18} height={18} />
                {t('common:menuSignIn')}
              </button>
              <button type="button" style={sheetItem} onClick={() => go('/signup')}>
                <IcoProfile width={18} height={18} />
                {t('common:menuRegister')}
              </button>
            </>
          )}
          <div style={{ height: 1, backgroundColor: tokens.border, margin: '4px 0' }} />
          <button type="button" style={sheetItem} onClick={() => go('/bible')}>
            <IcoBook width={18} height={18} />
            {t('common:readBible')}
          </button>
          <button type="button" style={sheetItem} onClick={() => go('/search')}>
            <IcoSearch width={18} height={18} />
            {t('common:search')}
          </button>
          <button type="button" style={sheetItem} onClick={() => go('/churches')}>
            <IcoChurch width={18} height={18} />
            {t('common:churches')}
          </button>
          <button type="button" style={sheetItem} onClick={() => go('/donate')}>
            <IcoDonate width={18} height={18} />
            {t('common:donate')}
          </button>
          {status === 'authed' && (
            <>
              <div style={{ height: 1, backgroundColor: tokens.border, margin: '4px 0' }} />
              <button
                type="button"
                style={{ ...sheetItem, color: tokens.danger }}
                onClick={() => {
                  setOpen(false);
                  void signOut();
                }}
              >
                <IcoLogout width={18} height={18} />
                {t('common:menuLogout')}
              </button>
            </>
          )}
        </div>
      )}

      <nav
        className="md:hidden"
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 45,
          backgroundColor: tokens.surface,
          borderTop: `1px solid ${tokens.border}`,
          boxShadow: tokens.shadowMd,
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)' }}>
          {tabs.map((it) => {
            const Ico = SECTION_ICONS[it.key];
            return (
              <Link
                key={it.href}
                href={it.href}
                style={itemStyle(it.active)}
                aria-current={it.active ? 'page' : undefined}
              >
                <Ico width={22} height={22} />
                <span style={labelStyle}>{it.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            style={itemStyle(pathname.startsWith('/account'))}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
          >
            {status === 'authed' ? (
              user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  style={{ width: 22, height: 22, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <span
                  aria-hidden
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: tokens.primary,
                    color: tokens.primaryText,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {initial}
                </span>
              )
            ) : (
              <IcoProfile width={22} height={22} />
            )}
            <span style={labelStyle}>{tabName ?? t('profile:signIn')}</span>
          </button>
        </div>
      </nav>
    </>
  );
}
