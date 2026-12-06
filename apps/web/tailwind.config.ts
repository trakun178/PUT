import type { Config } from 'tailwindcss';
import { palette, spacing, radii, fontSize as fontScale, lineHeight } from '@put/design-tokens';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}', // чтобы классы из @put/ui тоже собирались
  ],
  theme: {
    extend: {
      colors: {
        ...palette, // все цвета из design-tokens становятся Tailwind-классами (bg-bluePrimary, text-goldAccent и т.д.)
      },
      spacing: {
        ...spacing, // gap-sm, p-md, m-lg работают как нативные Tailwind-классы
      },
      borderRadius: {
        ...radii, // rounded-card, rounded-button, rounded-pill
      },
      fontSize: {
        ...fontScale, // text-base, text-lg, text-2xl соответствуют scale из typography.ts
      },
      lineHeight: {
        ...lineHeight, // leading-normal, leading-scripture (увеличенный интервал для Писания по ТЗ §6)
      },
    },
  },
  plugins: [],
};
export default config;
