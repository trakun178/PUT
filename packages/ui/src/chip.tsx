'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from './lib/cn.js';
import { useTheme } from './theme-provider.js';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  /** Опциональная иконка слева (например, эмодзи категории Family/Health/Work из референса). */
  leadingIcon?: React.ReactNode;
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ className, selected = false, leadingIcon, children, ...props }, ref) => {
    const { tokens } = useTheme();

    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={selected}
        className={cn(
          'inline-flex items-center gap-xs h-[32px] px-md rounded-pill text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-1',
          className,
        )}
        style={{
          backgroundColor: selected ? tokens.primary : tokens.surface,
          color: selected ? tokens.primaryText : tokens.text,
          border: `1px solid ${selected ? tokens.primary : tokens.border}`,
          outlineColor: tokens.accent,
        }}
        {...props}
      >
        {leadingIcon && <span aria-hidden>{leadingIcon}</span>}
        {children}
      </button>
    );
  },
);
Chip.displayName = 'Chip';
