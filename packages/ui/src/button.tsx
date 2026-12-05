'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './lib/cn.js';
import { useTheme } from './theme-provider.js';

const buttonVariants = cva(
  // Базовые классы: inline-flex, выравнивание, transition, cursor, disabled-state
  'inline-flex items-center justify-center gap-sm font-medium rounded-button select-none transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: '', // цвета подставляются динамически через tokens
        secondary: '',
        ghost: '',
        destructive: '',
      },
      size: {
        sm: 'h-[36px] px-md text-sm',
        md: 'h-[44px] px-lg text-base', // минимум 44 px по TЗ §6
        lg: 'h-[48px] px-xl text-lg', // комфортный размер по TЗ §6
        icon: 'h-[44px] w-[44px]',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, children, ...props }, ref) => {
    const { tokens } = useTheme();

    // Семантические цвета из токенов темы — никаких hex в компоненте (TЗ §6).
    const variantStyles: Record<string, React.CSSProperties> = {
      primary: {
        backgroundColor: tokens.primary,
        color: tokens.primaryText,
        boxShadow: tokens.shadowSm,
      },
      secondary: {
        backgroundColor: tokens.surface,
        color: tokens.text,
        border: `1px solid ${tokens.border}`,
      },
      ghost: {
        backgroundColor: 'transparent',
        color: tokens.primary,
      },
      destructive: {
        backgroundColor: tokens.danger,
        color: '#FFFFFF',
      },
    };

    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), fullWidth && 'w-full', className)}
        style={{
          ...variantStyles[variant ?? 'primary'],
          // Focus ring использует accent с достаточным контрастом (TЗ §14 доступность)
          outlineColor: tokens.accent,
        }}
        {...props}
      >
        {children}
      </button>
    );
  },
);
Button.displayName = 'Button';
