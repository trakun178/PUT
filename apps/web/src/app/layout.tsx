import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/lib/i18n-provider';
import { ThemeProvider } from '@put/ui';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'ПУТЬ',
  description: 'Христианская цифровая платформа — Вера. Молитва. Единство.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={inter.className}>
        <ThemeProvider initialSetting="system">
          <I18nProvider>{children}</I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
