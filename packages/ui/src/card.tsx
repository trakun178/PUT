'use client';

import { type HTMLAttributes, type ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './lib/cn.js';
import { useTheme } from './theme-provider.js';

const cardVariants = cva('flex flex-col overflow-hidden rounded-card', {
  variants: {
    elevation: {
      flat: '',
      outlined: '',
      elevated: '',
    },
    padding: {
      none: '',
      compact: '',
      normal: '',
    },
  },
  defaultVariants: {
    elevation: 'elevated',
    padding: 'normal',
  },
});

export interface CardProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  children?: ReactNode;
}

export function Card({ className, elevation, padding, children, ...props }: CardProps) {
  const { tokens } = useTheme();

  const elevationStyles: Record<string, React.CSSProperties> = {
    flat: { backgroundColor: 'transparent' },
    outlined: {
      backgroundColor: tokens.surface,
      border: `1px solid ${tokens.border}`,
    },
    elevated: {
      backgroundColor: tokens.surfaceRaised,
      boxShadow: tokens.shadowMd,
    },
  };

  const paddingPx: Record<string, number> = {
    none: 0,
    compact: 12,
    normal: tokens.spaceMd,
  };

  return (
    <div
      className={cn(cardVariants({ elevation, padding }), className)}
      style={{
        ...elevationStyles[elevation ?? 'elevated'],
        padding: `${paddingPx[padding ?? 'normal']}px`,
        borderRadius: `${tokens.radiusCard}px`,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
