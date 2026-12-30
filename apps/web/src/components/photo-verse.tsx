'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, useTheme } from '@put/ui';
import { ART_SCENES } from '@/components/daily-verse';

export interface PhotoVersePayload {
  text: string;
  reference: string;
}

const FONTS = [
  'Inter, system-ui, sans-serif',
  'Georgia, "Times New Roman", serif',
  '"Segoe Script", "Comic Sans MS", cursive',
];
const TEXT_COLORS = ['#FFFFFF', '#F7E7B4', '#102A43', '#000000'];

/** Экспорт стиха в картинку: клиентский Canvas, без сервера (ADR-021). */
export function PhotoVerseModal({
  payload,
  onClose,
}: {
  payload: PhotoVersePayload | null;
  onClose: () => void;
}) {
  const { t } = useTranslation('common');
  const { tokens } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [scene, setScene] = useState(0);
  const [color, setColor] = useState(TEXT_COLORS[0]);
  const [font, setFont] = useState(0);
  const [size, setSize] = useState(46);
  const [opacity, setOpacity] = useState(45);

  useEffect(() => {
    if (!payload) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const W = 1080,
      H = 1080;
    const s = ART_SCENES[scene % ART_SCENES.length];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, s.sky[0]);
    g.addColorStop(1, s.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (s.stars) {
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 60; i++) {
        const x = (i * 173) % W;
        const y = (i * 97) % Math.round(H * 0.5);
        ctx.beginPath();
        ctx.arc(x, y, i % 5 === 0 ? 3 : 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = s.accent;
    ctx.beginPath();
    ctx.arc((s.sunX / 400) * W, (s.sunY / 170) * H * 0.55, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = s.hill;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.78);
    ctx.bezierCurveTo(W * 0.25, H * 0.66, W * 0.5, H * 0.86, W * 0.75, H * 0.72);
    ctx.bezierCurveTo(W * 0.9, H * 0.64, W, H * 0.76, W, H * 0.7);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = s.hill2;
    ctx.beginPath();
    ctx.moveTo(0, H * 0.88);
    ctx.bezierCurveTo(W * 0.3, H * 0.8, W * 0.6, H * 0.95, W, H * 0.85);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(6, 16, 26, ${opacity / 100})`;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.font = `${size}px ${FONTS[font]}`;
    ctx.textAlign = 'center';
    const maxW = W - 200;
    const lines: string[] = [];
    let line = '';
    for (const w of payload.text.split(/\s+/)) {
      const probe = line ? `${line} ${w}` : w;
      if (ctx.measureText(probe).width > maxW && line) {
        lines.push(line);
        line = w;
      } else line = probe;
    }
    if (line) lines.push(line);
    const lh = size * 1.5;
    let y = H / 2 - ((lines.length - 1) * lh) / 2;
    for (const ln of lines) {
      ctx.fillText(ln, W / 2, y);
      y += lh;
    }
    ctx.fillStyle = s.accent;
    ctx.font = `600 ${Math.round(size * 0.55)}px ${FONTS[font]}`;
    ctx.fillText(payload.reference, W / 2, y + lh * 0.4);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '600 28px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('ПУТЬ', W - 40, H - 40);
  }, [payload, scene, color, font, size, opacity]);

  function download() {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `put-verse-${payload.reference.replace(/[^\w\d-]+/g, '_')}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }

  if (!payload) return null;
  const row: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' };
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        backgroundColor: 'rgba(0,0,0,0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        onMouseDown={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 460,
          maxHeight: '92vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: 16,
          borderRadius: tokens.radiusCard,
          backgroundColor: tokens.surface,
          border: `1px solid ${tokens.border}`,
          boxShadow: tokens.shadowMd,
        }}
      >
        <h2 style={{ color: tokens.text, fontSize: 18, fontWeight: 700 }}>{t('photoTitle')}</h2>
        <canvas
          ref={canvasRef}
          width={1080}
          height={1080}
          style={{
            width: '100%',
            borderRadius: tokens.radiusButton,
            border: `1px solid ${tokens.border}`,
          }}
        />
        <div>
          <p style={{ fontSize: 12, color: tokens.textSecondary, marginBottom: 4 }}>
            {t('photoScene')}
          </p>
          <div style={row}>
            {ART_SCENES.map((s, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${t('photoScene')} ${i + 1}`}
                onClick={() => setScene(i)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  border: scene === i ? `2px solid ${tokens.accent}` : `1px solid ${tokens.border}`,
                  background: `linear-gradient(180deg, ${s.sky[0]}, ${s.sky[1]})`,
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>
        <div>
          <p style={{ fontSize: 12, color: tokens.textSecondary, marginBottom: 4 }}>
            {t('photoTextColor')}
          </p>
          <div style={row}>
            {TEXT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                onClick={() => setColor(c)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  backgroundColor: c,
                  border: color === c ? `2px solid ${tokens.accent}` : `1px solid ${tokens.border}`,
                  cursor: 'pointer',
                }}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              aria-label={t('photoTextColor')}
              style={{
                width: 32,
                height: 28,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
              }}
            />
          </div>
        </div>
        <div>
          <p style={{ fontSize: 12, color: tokens.textSecondary, marginBottom: 4 }}>
            {t('photoFont')}
          </p>
          <div style={row}>
            <Button
              size="sm"
              variant={font === 0 ? 'primary' : 'secondary'}
              onClick={() => setFont(0)}
            >
              {t('photoFontSans')}
            </Button>
            <Button
              size="sm"
              variant={font === 1 ? 'primary' : 'secondary'}
              onClick={() => setFont(1)}
            >
              {t('photoFontSerif')}
            </Button>
            <Button
              size="sm"
              variant={font === 2 ? 'primary' : 'secondary'}
              onClick={() => setFont(2)}
            >
              {t('photoFontHand')}
            </Button>
          </div>
        </div>
        <label style={{ fontSize: 12, color: tokens.textSecondary }}>
          {t('photoSize')}: {size}
          <input
            type="range"
            min={28}
            max={72}
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </label>
        <label style={{ fontSize: 12, color: tokens.textSecondary }}>
          {t('photoOpacity')}: {opacity}%
          <input
            type="range"
            min={0}
            max={80}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </label>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Button variant="secondary" size="sm" onClick={onClose}>
            {t('actions.close')}
          </Button>
          <Button size="sm" onClick={download}>
            {t('photoDownload')}
          </Button>
        </div>
      </div>
    </div>
  );
}
