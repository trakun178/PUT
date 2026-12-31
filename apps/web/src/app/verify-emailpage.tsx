'use client';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { LoadingState, useTheme } from '@put/ui';
import { apiConfirmEmailToken } from '@/lib/auth-api';

function Confirm() {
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
        {state === 'idle' && <LoadingState message="Проверяем ссылку…" />}
        {state === 'ok' && (
          <p style={{ color: tokens.success, fontWeight: 600 }}>Email подтверждён ✓</p>
        )}
        {state === 'fail' && (
          <p style={{ color: tokens.danger }}>Ссылка недействительна или истекла</p>
        )}
        <p className="mt-4">
          <Link href="/account" style={{ color: tokens.link }}>
            В мой аккаунт
          </Link>
        </p>
      </div>
    </main>
  );
}
export default function Page() {
  return (
    <Suspense fallback={null}>
      <Confirm />
    </Suspense>
  );
}
