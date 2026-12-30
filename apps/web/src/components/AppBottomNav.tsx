'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';

/**
 * Мобильная навигация вместо подвала (договорённость с владельцем):
 * Дом, Библия, Планы, Поиск, Аватар/Войти. На десктопе скрыта.
 */
export function AppBottomNav() {
  const { t } = useTranslation(['common', 'profile']);
  const { tokens } = useTheme();
  const { user, status } = useAuth();
  const pathname = usePathname() ?? '';

  // Короткая подпись вклада: «Дмитрий Т.» или префикс email — не расползается.
  const tabName = (() => {
    if (status !== 'authed' || !user) return null;
    const src = (user.displayName ?? '').trim();
    if (src) {
      const p = src.split(/\s+/);
      return p.length >= 2 ? `${p[0]} ${p[1].charAt(0).toUpperCase()}.` : p[0];
    }
    if (user.email) return user.email.split('@')[0];
    return null;
  })();
  const initial = (tabName ?? 'Г').charAt(0).toUpperCase();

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
    }) as const;

  const labelStyle = {
    maxWidth: 72,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  } as const;

  const items = [
    {
      href: '/home',
      emoji: '🏠',
      label: t('common:navHome'),
      active: pathname === '/' || pathname.startsWith('/home'),
    },
    {
      href: '/bible',
      emoji: '📖',
      label: t('common:navBible'),
      active: pathname.startsWith('/bible') || pathname.startsWith('/books'),
    },
    {
      href: '/plans',
      emoji: '✅',
      label: t('common:navPlans'),
      active: pathname.startsWith('/plans'),
    },
    {
      href: '/search',
      emoji: '🔍',
      label: t('common:navSearch'),
      active: pathname.startsWith('/search'),
    },
  ];

  return (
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
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            style={itemStyle(it.active)}
            aria-current={it.active ? 'page' : undefined}
          >
            <span aria-hidden style={{ fontSize: 20, lineHeight: 1 }}>
              {it.emoji}
            </span>
            <span style={labelStyle}>{it.label}</span>
          </Link>
        ))}
        <Link
          href="/account"
          style={itemStyle(pathname.startsWith('/account'))}
          aria-current={pathname.startsWith('/account') ? 'page' : undefined}
        >
          {status === 'authed' ? (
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
          ) : (
            <span aria-hidden style={{ fontSize: 20, lineHeight: 1 }}>
              👤
            </span>
          )}
          <span style={labelStyle}>{tabName ?? t('profile:signIn')}</span>
        </Link>
      </div>
    </nav>
  );
}
