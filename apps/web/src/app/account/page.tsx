'use client';

import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, SegmentedControl, useTheme, type SegmentOption } from '@put/ui';
import { changeLanguage, SUPPORTED_LOCALES, type SupportedLocale } from '@put/i18n';
import type { ThemeSetting } from '@put/design-tokens';
import { useAuth } from '@/lib/auth-context';

export default function AccountPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation(['profile', 'common']);
  const { tokens, setting, setSetting } = useTheme();
  const { user, status, signOut } = useAuth();

  const localeOptions: SegmentOption<SupportedLocale>[] = SUPPORTED_LOCALES.map((lng) => ({
    value: lng,
    label: t(`common:languages.${lng}`),
  }));

  const themeOptions: SegmentOption<ThemeSetting>[] = [
    { value: 'system', label: t('profile:themeSystem') },
    { value: 'light', label: t('profile:themeLight') },
    { value: 'dark', label: t('profile:themeDark') },
  ];

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-4">
        {/* Шапка раздела: заголовок + кнопка «Пожертвовать» для гостя и авторизованного */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
            {t('profile:myAccount')}
          </h1>
          <Button size="sm" onClick={() => router.push('/donate')}>
            {t('common:donate')}
          </Button>
        </div>

        <Card elevation="elevated" padding="normal">
          {status === 'authed' && user ? (
            <div className="flex flex-col gap-4">
              <div>
                <p className="text-sm" style={{ color: tokens.textSecondary }}>
                  {t('profile:account')}
                </p>
                <p className="text-base font-medium" style={{ color: tokens.text }}>
                  {user.displayName ?? user.email}
                </p>
                {user.displayName && (
                  <p className="text-sm" style={{ color: tokens.textSecondary }}>
                    {user.email}
                  </p>
                )}
              </div>
              <div>
                <Button variant="secondary" onClick={() => void signOut()}>
                  {t('profile:logout')}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-sm" style={{ color: tokens.textSecondary }}>
                {t('profile:guestStatus')}
              </p>
              <Button size="lg" fullWidth onClick={() => router.push('/signin')}>
                {t('profile:signIn')}
              </Button>
              <Button
                size="lg"
                fullWidth
                variant="secondary"
                onClick={() => router.push('/signup')}
              >
                {t('profile:register')}
              </Button>
            </div>
          )}
        </Card>

        <Card elevation="elevated" padding="normal">
          <div className="flex flex-col gap-4">
            <div>
              <p className="mb-2 text-sm font-medium" style={{ color: tokens.text }}>
                {t('profile:language')}
              </p>
              <SegmentedControl
                options={localeOptions}
                value={
                  (SUPPORTED_LOCALES as readonly string[]).includes(i18n.language)
                    ? (i18n.language as SupportedLocale)
                    : 'ru'
                }
                onChange={(lng) => void changeLanguage(lng)}
                ariaLabel={t('profile:language')}
              />
            </div>
            <div>
              <p className="mb-2 text-sm font-medium" style={{ color: tokens.text }}>
                {t('profile:theme')}
              </p>
              <SegmentedControl
                options={themeOptions}
                value={setting}
                onChange={(v) => setSetting(v)}
                ariaLabel={t('profile:theme')}
              />
            </div>
          </div>
        </Card>
      </div>
    </main>
  );
}
