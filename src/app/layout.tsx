import './globals.css';

import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, DM_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { YEAR } from '@/lib/config';
import { cn } from '@/lib/utils';

const generateMetadata = async (): Promise<Metadata> => {
  const t = await getTranslations('meta');

  return {
    title: t('title', { year: YEAR }),
    description: t('description', { year: YEAR }),
    // A link for friends and family, not for search engines
    robots: { index: false, follow: false },
  };
};

// Shrink the page when the on-screen keyboard opens, so the sticky share
// button stays above it (Android honours this, iOS ignores it)
const viewport: Viewport = {
  interactiveWidget: 'resizes-content',
  themeColor: '#f7f5fb',
  viewportFit: 'cover',
};

// Self-hosted by next/font at build time, exposed as CSS variables that
// --font-family and --font-family-display in globals.css pick up
const dmSans = DM_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
});

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext'],
  weight: ['500', '700', '800'],
  variable: '--font-bricolage',
});

const RootLayout = async ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale} className={cn(dmSans.variable, bricolage.variable)}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
};

export { generateMetadata, viewport };
export default RootLayout;
