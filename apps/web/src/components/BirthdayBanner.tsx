'use client';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';

/** Автопоздравление: сверка месяца и дня birthDate с сегодня (локально). */
export function BirthdayBanner() {
  const { t } = useTranslation('profile');
  const { tokens } = useTheme();
  const { user, status } = useAuth();
  if (status !== 'authed' || !user?.birthDate) return null;

  const [, mm, dd] = user.birthDate.split('-');
  const now = new Date();
  if (now.getMonth() + 1 !== Number(mm) || now.getDate() !== Number(dd)) return null;

  const first = (user.fullName ?? user.displayName ?? user.email ?? '').trim().split(/\s+/)[0];
  return (
    <div
      role="status"
      style={{
        padding: '10px 16px',
        textAlign: 'center',
        fontSize: 14,
        fontWeight: 600,
        color: tokens.accentText,
        backgroundColor: tokens.accent,
      }}
    >
      🎉 {t('birthdayWish', { name: first })}
    </div>
  );
}
