'use client';
import { type HTMLAttributes, type ReactNode, type CSSProperties } from 'react';
import { useTheme } from './theme-provider.js';

export type CardElevation = 'flat' | 'outlined' | 'elevated';
export type CardPadding = 'none' | 'compact' | 'normal';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevation?: CardElevation;
  padding?: CardPadding;
  children?: ReactNode;
}

export function Card({
  elevation = 'elevated',
  padding = 'normal',
  style,
  children,
  ...props
}: CardProps) {
  const { tokens } = useTheme();
  const elev: Record<CardElevation, CSSProperties> = {
    flat: { backgroundColor: 'transparent' },
    outlined: {
      backgroundColor: tokens.surface,
      border: `1px solid ${tokens.border}`,
      boxShadow: tokens.shadowSm,
    },
    elevated: {
      backgroundColor: tokens.surfaceRaised,
      border: `1px solid ${tokens.border}`,
      boxShadow: tokens.shadowMd,
    },
  };
  const pad: Record<CardPadding, number> = { none: 0, compact: 12, normal: tokens.spaceMd };
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        borderRadius: tokens.radiusCard,
        overflow: 'hidden',
        padding: pad[padding],
        ...elev[elevation],
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
