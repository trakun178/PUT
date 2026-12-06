'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, SegmentedControl, type SegmentOption } from '@put/ui';
import { SUPPORTED_LOCALES, changeLanguage, type SupportedLocale } from '@put/i18n';

export default function OnboardingPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation('common');
  const [locale, setLocale] = useState<SupportedLocale>(i18n.language as SupportedLocale);

  const options: SegmentOption<SupportedLocale>[] = SUPPORTED_LOCALES.map(
    (lng: SupportedLocale) => ({
      value: lng,
      label: t(`languages.${lng}`),
    }),
  );

  async function handleContinueAsGuest() {
    await changeLanguage(locale);
    router.push('/home');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-md">
      <Card elevation="elevated" padding="normal" className="w-full max-w-[480px]">
        <h1 className="text-2xl font-bold mb-lg text-center">{t('appName')}</h1>
        <p className="text-sm text-textSecondary mb-xl text-center">{t('tagline')}</p>

        <div className="mb-xl">
          <label className="block text-sm font-medium mb-sm">{t('actions.continue')}:</label>
          <SegmentedControl
            options={options}
            value={locale}
            onChange={(v: SupportedLocale) => setLocale(v)}
            ariaLabel={t('languages.ru')}
          />
        </div>

        <Button fullWidth size="lg" onClick={handleContinueAsGuest}>
          Продолжить как гость
        </Button>

        <div className="mt-lg text-center">
          <a href="/signin" className="text-primary hover:underline text-sm">
            Войти / Регистрация
          </a>
        </div>
      </Card>
    </div>
  );
}
