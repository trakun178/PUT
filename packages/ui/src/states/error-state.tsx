'use client';

import { useTheme } from '../theme-provider.js';
import { Button } from '../button.js';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Что-то пошло не так',
  message,
  onRetry,
  retryLabel = 'Повторить',
}: ErrorStateProps) {
  const { tokens } = useTheme();
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-md py-xxl px-lg text-center"
    >
      <div
        aria-hidden
        className="flex h-[48px] w-[48px] items-center justify-center rounded-full"
        style={{ backgroundColor: `${tokens.danger}20`, color: tokens.danger }}
      >
        !
      </div>
      <h3 className="text-lg font-semibold" style={{ color: tokens.text }}>
        {title}
      </h3>
      <p className="text-sm max-w-[420px]" style={{ color: tokens.textSecondary }}>
        {message}
      </p>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
