'use client';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { useTheme } from './theme-provider.js';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  leadingIcon?: React.ReactNode;
}

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  ({ selected = false, leadingIcon, style, children, ...props }, ref) => {
    const { tokens } = useTheme();
    return (
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={selected}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          height: 32,
          padding: '0 14px',
          borderRadius: 999,
          fontSize: 14,
          fontWeight: 500,
          cursor: 'pointer',
          transition: 'background-color .15s ease',
          backgroundColor: selected ? tokens.primary : tokens.surface,
          color: selected ? tokens.primaryText : tokens.text,
          border: `1px solid ${selected ? tokens.primary : tokens.border}`,
          ...style,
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
