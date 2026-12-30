import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { I18nProvider } from '@/lib/i18n-provider';
import { ThemeProvider } from '@put/ui';
import { AuthProvider } from '@/lib/auth-context';
import { AppHeader } from '@/components/AppHeader';
import { AppFooter } from '@/components/AppFooter';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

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
          <I18nProvider>
            <AuthProvider>
              <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <AppHeader />
                <div style={{ flex: 1 }}>{children}</div>
                <AppFooter />
              </div>
            </AuthProvider>
          </I18nProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
