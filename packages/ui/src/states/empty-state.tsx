'use client';

import { type ReactNode } from 'react';
import { useTheme } from '../theme-provider.js';
import { Button, type ButtonProps } from '../button.js';

export interface EmptyStateProps {
  title: string;
  description?: string;
  illustration?: ReactNode;
  action?: Omit<ButtonProps, 'children'> & { children: ReactNode };
}

export function EmptyState({ title, description, illustration, action }: EmptyStateProps) {
  const { tokens } = useTheme();
  return (
    <div className="flex flex-col items-center justify-center gap-md py-xxl px-lg text-center">
      {illustration && (
        <div aria-hidden style={{ opacity: 0.6 }}>
          {illustration}
        </div>
      )}
      <h3 className="text-lg font-semibold" style={{ color: tokens.text }}>
        {title}
      </h3>
      {description && (
        <p className="text-sm max-w-[420px]" style={{ color: tokens.textSecondary }}>
          {description}
        </p>
      )}
      {action && (
        <Button variant={action.variant ?? 'primary'} onClick={action.onClick}>
          {action.children}
        </Button>
      )}
    </div>
  );
}
