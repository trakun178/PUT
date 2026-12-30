'use client';

import { type ReactNode } from 'react';
import { useTheme } from './theme-provider.js';

export interface SegmentOption<T extends string> {
  value: T;
  label: ReactNode;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * Переключатель сегментов на inline-стилях: не зависит от генерации
 * Tailwind-токенов в потребляющем приложении (дефект «слипшихся» label).
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SegmentedControlProps<T>) {
  const { tokens } = useTheme();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={className}
      style={{
        display: 'inline-flex',
        padding: 4,
        gap: 4,
        borderRadius: 999,
        backgroundColor: tokens.background,
        border: `1px solid ${tokens.border}`,
      }}
    >
      {options.map((opt) => {
        const isActive = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(opt.value)}
            style={{
              minWidth: 80,
              height: 36,
              padding: '0 16px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              backgroundColor: isActive ? tokens.surface : 'transparent',
              color: isActive ? tokens.text : tokens.textSecondary,
              boxShadow: isActive ? tokens.shadowSm : 'none',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
