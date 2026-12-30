'use client';
import { useTranslation } from 'react-i18next';
import { Button, useTheme } from '@put/ui';
import { HIGHLIGHT_PALETTE } from '@/lib/highlights';

export interface VerseMenuState {
  verses: number[];
  x: number;
  y: number;
  stage: 'actions' | 'colors';
}

export function VerseActionMenu({
  state,
  onColors,
  onPaint,
  onClear,
  onPrayer,
  onPhoto,
}: {
  state: VerseMenuState;
  onColors: () => void;
  onPaint: (hex: string) => void;
  onClear: () => void;
  onPrayer: () => void;
  onPhoto: () => void;
}) {
  const { t } = useTranslation('common');
  const { tokens } = useTheme();
  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      className="fixed z-50 flex items-center gap-1 rounded-card p-2"
      style={{
        left: Math.min(
          Math.max(state.x, 160),
          (typeof window !== 'undefined' ? window.innerWidth : 1200) - 160,
        ),
        top: state.y,
        transform: 'translateX(-50%)',
        backgroundColor: tokens.surface,
        border: `1px solid ${tokens.border}`,
        boxShadow: tokens.shadowMd,
      }}
      role="menu"
    >
      {state.stage === 'actions' ? (
        <>
          <Button size="sm" variant="secondary" onClick={onColors}>
            {t('menuColor')}
          </Button>
          <Button size="sm" variant="secondary" onClick={onPrayer}>
            {t('menuPrayer')}
          </Button>
          <Button size="sm" variant="secondary" onClick={onPhoto}>
            {t('menuPhoto')}
          </Button>
        </>
      ) : (
        <>
          {HIGHLIGHT_PALETTE.map((c) => (
            <button
              key={c.hex}
              type="button"
              title={c.name}
              aria-label={c.name}
              onClick={() => onPaint(c.hex)}
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                backgroundColor: c.hex,
                border: `1px solid ${tokens.border}`,
                cursor: 'pointer',
              }}
            />
          ))}
          <button
            type="button"
            title={t('clearHighlight')}
            aria-label={t('clearHighlight')}
            onClick={onClear}
            style={{
              marginLeft: 4,
              height: 28,
              padding: '0 8px',
              borderRadius: tokens.radiusButton,
              fontSize: 12,
              color: tokens.textSecondary,
              border: `1px solid ${tokens.border}`,
              backgroundColor: 'transparent',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </>
      )}
    </div>
  );
}
