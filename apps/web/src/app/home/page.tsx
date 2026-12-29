'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadingState, EmptyState, ErrorState, Card, Button } from '@put/ui';
import { useAuth } from '@/lib/auth-context';
import { useTheme } from '@put/ui';
import Link from 'next/link';

type State = 'loading' | 'success' | 'empty' | 'error';

export default function HomePage() {
  const { t } = useTranslation('home');
  const [state, setState] = useState<State>('loading');
  const [data, setData] = useState<any>(null);
  const { user, status, signOut } = useAuth();
  const { tokens } = useTheme();

  // Имитация запроса к API (реальный вызов будет на Этапе 5+)
  useEffect(() => {
    const timer = setTimeout(() => {
      // Для демонстрации чередуем состояния
      const random = Math.random();
      if (random < 0.33) {
        setState('success');
        setData({ verseOfDay: 'Ибо так возлюбил Бог мир...', context: 'John 3:16' });
      } else if (random < 0.66) {
        setState('empty');
      } else {
        setState('error');
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  if (state === 'loading') return <LoadingState message={t('common:states.loading')} />;
  if (state === 'error')
    return (
      <ErrorState message={t('common:states.errorNetwork')} onRetry={() => setState('loading')} />
    );
  if (state === 'empty')
    return (
      <EmptyState
        title={t('common:states.empty')}
        description="Пока нет материалов"
        action={{ children: 'Обновить', onClick: () => setState('loading') }}
      />
    );

  return (
    <div className="min-h-screen bg-background p-lg">
      <header className="mb-xl">
        <h1 className="text-2xl font-bold">{t('greetingMorning')}</h1>
        <p className="text-sm text-textSecondary">
          {t('todayDate', { date: new Date().toLocaleDateString('ru-RU') })}
        </p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          {status === 'authed' && user?.email ? (
            <>
              <span style={{ color: tokens.textSecondary }}>
                {t('auth:signedInAs', { email: user.email })}
              </span>
              <Link href="/account" style={{ color: tokens.link }}>
                {t('profile:myAccount')}
              </Link>
              <Button variant="ghost" size="sm" onClick={() => void signOut()}>
                {t('auth:signOut')}
              </Button>
            </>
          ) : (
            <Link href="/account" style={{ color: tokens.link }}>
              {t('profile:myAccount')}
            </Link>
          )}
        </div>
      </header>

      <section className="grid gap-lg md:grid-cols-2">
        <Card elevation="outlined" padding="compact">
          <h2 className="text-lg font-semibold mb-sm">{t('verseOfDay')}</h2>
          <blockquote className="italic text-textPrimary mb-md">{data.verseOfDay}</blockquote>
          <cite className="text-xs text-textSecondary">{data.context}</cite>
        </Card>

        <Card elevation="flat" padding="none">
          <div className="p-md">
            <h2 className="text-lg font-semibold mb-sm">{t('devotionalToday')}</h2>
            <p className="text-sm text-textSecondary mb-md">Размышление дня скоро появится...</p>
            <Button variant="ghost" size="sm">
              {t('startPrayer')}
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
