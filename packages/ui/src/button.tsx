'use client';
import { forwardRef, type ButtonHTMLAttributes, type CSSProperties } from 'react';
import { useTheme } from './theme-provider.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const SIZE: Record<ButtonSize, CSSProperties> = {
  sm: { height: 36, padding: '0 14px', fontSize: 14 },
  md: { height: 44, padding: '0 20px', fontSize: 16 }, // ≥44 px по ТЗ §6
  lg: { height: 48, padding: '0 24px', fontSize: 17 },
  icon: { height: 44, width: 44, padding: 0, fontSize: 16 },
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', fullWidth, style, children, ...props }, ref) => {
    const { tokens } = useTheme();
    const palette: Record<ButtonVariant, CSSProperties> = {
      primary: {
        backgroundColor: tokens.primary,
        color: tokens.primaryText,
        border: 'none',
        boxShadow: tokens.shadowSm,
      },
      secondary: {
        backgroundColor: tokens.surface,
        color: tokens.text,
        border: `1px solid ${tokens.border}`,
        boxShadow: tokens.shadowSm,
      },
      ghost: { backgroundColor: 'transparent', color: tokens.link, border: 'none' },
      destructive: { backgroundColor: tokens.danger, color: '#FFFFFF', border: 'none' },
    };
    return (
      <button
        ref={ref}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          borderRadius: tokens.radiusButton,
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'opacity .15s ease, box-shadow .15s ease',
          width: fullWidth ? '100%' : undefined,
          ...(props.disabled ? { opacity: 0.5, cursor: 'not-allowed' } : {}),
          ...SIZE[size],
          ...palette[variant],
          ...style,
        }}
        {...props}
      >
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
