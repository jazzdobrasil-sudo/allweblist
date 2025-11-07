import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'AllWebList - Comprehensive Web Directory',
    template: '%s | AllWebList',
  },
  description: 'Discover quality websites across all categories. The most comprehensive and automated web directory on the internet.',
  keywords: ['web directory', 'website listing', 'internet directory', 'website catalog', 'discover websites'],
  authors: [{ name: 'AllWebList' }],
  creator: 'AllWebList',
  publisher: 'AllWebList',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://allweblist.org'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://allweblist.org',
    siteName: 'AllWebList',
    title: 'AllWebList - Comprehensive Web Directory',
    description: 'Discover quality websites across all categories. The most comprehensive and automated web directory on the internet.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AllWebList - Comprehensive Web Directory',
    description: 'Discover quality websites across all categories.',
    creator: '@allweblist',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
