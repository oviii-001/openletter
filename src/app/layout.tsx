import type { Metadata } from 'next';
import { Instrument_Serif, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';

import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'openletter, dec 2026',
  description:
    '2026 is almost over. Leave Ismam Hasan Ovi an anonymous note on the open wall.',
  openGraph: {
    title: 'openletter, dec 2026',
    description:
      '2026 is almost over. Leave Ismam Hasan Ovi an anonymous note on the open wall.',
    type: 'website',
    locale: 'en_US',
    siteName: 'openletter',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'openletter, dec 2026',
    description:
      '2026 is almost over. Leave Ismam Hasan Ovi an anonymous note on the open wall.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
