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
  title: 'Openletter — Closing out 2026',
  description:
    'An open anonymous wall for Ismam Hasan Ovi. Leave advice, a question, or a note before 2026 ends.',
  openGraph: {
    title: 'Openletter — Closing out 2026',
    description:
      'Leave Ismam Hasan Ovi an anonymous piece of advice, a question, or a random note on the live 2026 wall.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Openletter',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Openletter — Closing out 2026',
    description:
      'Leave Ismam Hasan Ovi an anonymous piece of advice, a question, or a random note on the live 2026 wall.',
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
