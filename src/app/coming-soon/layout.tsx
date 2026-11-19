import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

export const metadata: Metadata = {
  title: {
    absolute: 'Coming Soon | BEYOND HUMANS',
  },
  description:
    'Beyond conventional fashion, BEYOND HUMANS brings a new identity to contemporary clothing through architectural design, expressive proportions and a philosophy of individuality.',
  alternates: {
    canonical: `${siteUrl}/coming-soon`,
  },
  openGraph: {
    title: 'Coming Soon | BEYOND HUMANS',
    description:
      'Beyond conventional fashion, BEYOND HUMANS brings a new identity to contemporary clothing through architectural design, expressive proportions and a philosophy of individuality.',
    url: `${siteUrl}/coming-soon`,
    siteName: 'BEYOND HUMANS',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Coming Soon | BEYOND HUMANS',
    description:
      'Beyond conventional fashion, BEYOND HUMANS brings a new identity to contemporary clothing through architectural design, expressive proportions and a philosophy of individuality.',
  },
};

export default function ComingSoonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

