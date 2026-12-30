import { dayIndex } from '@/components/daily-verse';

/** Над заголовком главы: терновый венок и корона сменяют друг друга по дню. */
export function ChapterOrnament() {
  const variant = dayIndex() % 2 === 0 ? 'thorns' : 'crown';
  const style = { display: 'block', margin: '0 auto 4px' } as const;
  if (variant === 'thorns') {
    return (
      <svg width="72" height="34" viewBox="0 0 72 34" fill="none" aria-hidden style={style}>
        <path
          d="M10 22 C 22 8, 50 8, 62 22"
          stroke="#6B4A2F"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M10 22 C 22 32, 50 32, 62 22"
          stroke="#54371F"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M18 15 l-4 -6 M28 11 l-2 -7 M36 10 l0 -7 M44 11 l2 -7 M54 15 l4 -6"
          stroke="#6B4A2F"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M22 27 l-3 5 M36 29 l0 5 M50 27 l3 5"
          stroke="#54371F"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg width="72" height="34" viewBox="0 0 72 34" fill="none" aria-hidden style={style}>
      <path
        d="M14 26 L18 10 L27 19 L36 6 L45 19 L54 10 L58 26 Z"
        fill="#D6A94E"
        stroke="#8A6D1F"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <rect x="14" y="26" width="44" height="5" rx="2.5" fill="#8A6D1F" />
      <circle cx="36" cy="16" r="2.4" fill="#7A1F1F" />
      <circle cx="24" cy="20" r="1.8" fill="#173B63" />
      <circle cx="48" cy="20" r="1.8" fill="#173B63" />
    </svg>
  );
}
