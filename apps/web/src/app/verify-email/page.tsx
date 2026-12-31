'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { LoadingState, useTheme } from '@put/ui';
import { apiConfirmEmailToken } from '@/lib/auth-api';

function ConfirmInner() {
  const { t } = useTranslation('profile');
  const { tokens } = useTheme();
  const sp = useSearchParams();
  const token = sp.get('token') ?? '';
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');

  useEffect(() => {
    if (!token) {
      setState('fail');
      return;
    }
    apiConfirmEmailToken(token)
      .then(() => setState('ok'))
      .catch(() => setState('fail'));
  }, [token]);

  return (
    <main className="min-h-screen p-8" style={{ backgroundColor: tokens.background }}>
      <div className="mx-auto max-w-[480px] text-center">
        {state === 'idle' && <LoadingState message={t('verifyChecking')} />}
        {state === 'ok' && (
          <p style={{ color: tokens.success, fontWeight: 700, fontSize: 18 }}>✓ {t('verifyOk')}</p>
        )}
        {state === 'fail' && (
          <p style={{ color: tokens.danger, fontWeight: 600 }}>{t('verifyFail')}</p>
        )}
        <p className="mt-4">
          <Link href="/account" style={{ color: tokens.link }}>
            {t('backToAccount')}
          </Link>
        </p>
      </div>
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <ConfirmInner />
    </Suspense>
  );
}
