'use client';

import { type ReactNode } from 'react';
import { cn } from './lib/cn.js';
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
      className={cn('inline-flex p-xs rounded-pill gap-xs', className)}
      style={{ backgroundColor: tokens.background, border: `1px solid ${tokens.border}` }}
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
            className={cn(
              'flex-1 min-w-[80px] h-[36px] px-md rounded-pill text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
            )}
            style={{
              backgroundColor: isActive ? tokens.surface : 'transparent',
              color: isActive ? tokens.text : tokens.textSecondary,
              boxShadow: isActive ? tokens.shadowSm : 'none',
              outlineColor: tokens.accent,
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
