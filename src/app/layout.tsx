import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';

import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Leave a note for Ismam Hasan Ovi',
  description:
    '2026 is almost over. Leave Ismam Hasan Ovi an anonymous note on the open wall.',
  openGraph: {
    title: 'Leave a note for Ismam Hasan Ovi',
    description:
      '2026 is almost over. Leave Ismam Hasan Ovi an anonymous note on the open wall.',
    type: 'website',
    locale: 'en_US',
    siteName: 'openletter',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Leave a note for Ismam Hasan Ovi',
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
      data-accent="red"
      className={`${geistSans.variable} ${geistMono.variable}`}
      style={{ colorScheme: 'dark' }}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
