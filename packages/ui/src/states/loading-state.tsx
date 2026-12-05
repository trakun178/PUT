'use client';

import { useTheme } from '../theme-provider.js';

export interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Загрузка…' }: LoadingStateProps) {
  const { tokens } = useTheme();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-md py-xxl"
    >
      <div
        className="h-[32px] w-[32px] animate-spin rounded-full"
        style={{
          border: `3px solid ${tokens.border}`,
          borderTopColor: tokens.primary,
        }}
        aria-hidden
      />
      <span className="text-sm" style={{ color: tokens.textSecondary }}>
        {message}
      </span>
    </div>
  );
}
