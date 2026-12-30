'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { Button, Card, useTheme } from '@put/ui';
import { useAuth } from '@/lib/auth-context';

export default function HomePage() {
  const { t, i18n } = useTranslation(['home', 'auth', 'profile']);
  const { tokens } = useTheme();
  const { user, status, signOut } = useAuth();
  const [today, setToday] = useState('');

  useEffect(() => {
    const loc = i18n.language === 'en' ? 'en-US' : 'ru-RU';
    setToday(new Date().toLocaleDateString(loc));
  }, [i18n.language]);

  return (
    <main className="min-h-screen p-4 md:p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto w-full max-w-[960px]">
        <header className="mb-6">
          <h1 className="text-2xl font-bold" style={{ color: tokens.text }}>
            {t('home:greetingMorning', { defaultValue: 'Доброе утро' })}
          </h1>
          <p className="text-sm" style={{ color: tokens.textSecondary }}>
            {today
              ? t('home:todayDate', { date: today })
              : t('home:todayLabel', { defaultValue: 'Сегодня' })}
          </p>
          <nav className="mt-3 flex flex-wrap items-center gap-3 text-sm">
            <Link href="/bible" style={{ color: tokens.link }}>
              {t('home:bible', { defaultValue: 'Библия' })}
            </Link>
            <Link href="/account" style={{ color: tokens.link }}>
              {t('profile:myAccount', { defaultValue: 'Мой аккаунт' })}
            </Link>
            {status === 'authed' && user?.email ? (
              <>
                <span style={{ color: tokens.textSecondary }}>
                  {t('auth:signedInAs', { email: user.email })}
                </span>
                <Button variant="ghost" size="sm" onClick={() => void signOut()}>
                  {t('auth:signOut', { defaultValue: 'Выйти' })}
                </Button>
              </>
            ) : (
              <span style={{ color: tokens.textSecondary }}>
                {t('profile:guestStatus', { defaultValue: 'Гостевой режим' })}
              </span>
            )}
          </nav>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <Card elevation="outlined" padding="compact">
            <h2 className="mb-2 text-lg font-semibold" style={{ color: tokens.text }}>
              {t('home:verseOfDay', { defaultValue: 'Стих дня' })}
            </h2>
            <blockquote className="italic" style={{ color: tokens.text }}>
              {t('home:verseText', { defaultValue: 'Ибо так возлюбил Бог мир…' })}
            </blockquote>
            <cite className="mt-1 block text-xs" style={{ color: tokens.textSecondary }}>
              John 3:16
            </cite>
          </Card>
          <Card elevation="flat" padding="none">
            <div className="p-4">
              <h2 className="mb-2 text-lg font-semibold" style={{ color: tokens.text }}>
                {t('home:devotionalToday', { defaultValue: 'Размышление дня' })}
              </h2>
              <p className="mb-3 text-sm" style={{ color: tokens.textSecondary }}>
                {t('home:devotionalSoon', { defaultValue: 'Размышление дня скоро появится…' })}
              </p>
              <Button variant="ghost" size="sm">
                {t('home:startPrayer', { defaultValue: 'Начать молитву' })}
              </Button>
            </div>
          </Card>
        </section>
        <section
          style={{
            marginTop: 24,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 12,
          }}
        >
          <Link
            href="/bible"
            style={{
              textDecoration: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              padding: 16,
              borderRadius: tokens.radiusCard,
              backgroundColor: tokens.surface,
              border: `1px solid ${tokens.border}`,
              boxShadow: tokens.shadowSm,
              color: tokens.text,
            }}
          >
            <span aria-hidden style={{ fontSize: 24 }}>
              📖
            </span>
            <span style={{ fontWeight: 600 }}>{t('home:tileBible')}</span>
          </Link>
          {(
            [
              ['📚', t('home:tileBooks')],
              ['🎓', t('home:tileLessons')],
              ['✅', t('home:tilePlans')],
              ['🎬', t('home:tileVideos')],
            ] as Array<[string, string]>
          ).map(([emoji, label]) => (
            <div
              key={label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                padding: 16,
                borderRadius: tokens.radiusCard,
                backgroundColor: tokens.surface,
                border: `1px solid ${tokens.border}`,
                color: tokens.textSecondary,
                opacity: 0.8,
              }}
            >
              <span aria-hidden style={{ fontSize: 24 }}>
                {emoji}
              </span>
              <span style={{ fontWeight: 600, color: tokens.text }}>{label}</span>
              <span
                style={{
                  fontSize: 11,
                  padding: '2px 8px',
                  borderRadius: 999,
                  backgroundColor: tokens.background,
                  color: tokens.textSecondary,
                }}
              >
                {t('home:soonBadge')}
              </span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
