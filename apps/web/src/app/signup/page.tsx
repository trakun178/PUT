'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Button, Card, useTheme } from '@put/ui';
import { ApiClientError } from '@put/api-client';
import { useAuth } from '@/lib/auth-context';

export default function SignUpPage() {
  const router = useRouter();
  const { t, i18n } = useTranslation('auth');
  const { tokens } = useTheme();
  const { signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const inputStyle = {
    backgroundColor: tokens.surface,
    color: tokens.text,
    border: `1px solid ${tokens.border}`,
    borderRadius: tokens.radiusButton,
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signUp({
        email,
        password,
        displayName: displayName.trim() || undefined,
        locale: i18n.language === 'en' ? 'en' : 'ru',
      });
      router.push('/home');
    } catch (err) {
      const code = err instanceof ApiClientError ? err.code : 'network';
      setError(t(`errors.${code}`, { defaultValue: t('errors.network') }));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4"
      style={{ backgroundColor: tokens.background }}
    >
      <Card elevation="elevated" padding="normal" className="w-full max-w-[420px]">
        <h1 className="text-2xl font-bold mb-4" style={{ color: tokens.text }}>
          {t('signUpTitle')}
        </h1>
        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm" style={{ color: tokens.textSecondary }}>
            {t('email')}
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 px-3 outline-none"
              style={inputStyle}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm" style={{ color: tokens.textSecondary }}>
            {t('displayName')} ({t('displayNameHint')})
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-11 px-3 outline-none"
              style={inputStyle}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm" style={{ color: tokens.textSecondary }}>
            {t('password')}
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 px-3 outline-none"
              style={inputStyle}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm" style={{ color: tokens.danger }}>
              {error}
            </p>
          )}
          <Button type="submit" size="lg" fullWidth disabled={submitting}>
            {t('submitSignUp')}
          </Button>
        </form>
        <div className="mt-4 flex flex-col gap-2 text-sm text-center">
          <Link href="/signin" style={{ color: tokens.link }}>
            {t('toSignIn')}
          </Link>
          <Link href="/home" style={{ color: tokens.textSecondary }}>
            {t('guestContinue')}
          </Link>
        </div>
      </Card>
    </main>
  );
}
