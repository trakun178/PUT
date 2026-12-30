'use client';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';

/**
 * Глобальная шапка: с любой страницы — на главную (пункт 2 владельца),
 * кнопка «Пожертвовать» и вход в «Мой аккаунт» с аватаром и меткой «(Вы)».
 */
export function AppHeader() {
  const { t } = useTranslation(['common', 'profile']);
  const { tokens } = useTheme();
  const { user, status } = useAuth();
  const initial = (user?.displayName ?? user?.email ?? 'Я').charAt(0).toUpperCase();

  return (
    <header
      className="sticky top-0 z-40"
      style={{ backgroundColor: tokens.surface, borderBottom: `1px solid ${tokens.border}` }}
    >
      <div className="mx-auto flex h-14 w-full max-w-[960px] items-center justify-between px-4">
        <Link href="/home" className="text-lg font-bold" style={{ color: tokens.text }}>
          {t('common:appName')}
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/donate" style={{ color: tokens.link }}>
            {t('common:donate')}
          </Link>
          <Link href="/account" className="flex items-center gap-2" style={{ color: tokens.link }}>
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
