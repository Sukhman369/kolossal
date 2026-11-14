import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

export const metadata: Metadata = {
  title: 'Pre-Order Allocation & Drop 01 | BEYOND HUMANS',
  description:
    'Custom-milled heavyweight organic cotton in architectural proportions. Strictly 150 individually numbered garments handcrafted in our in-house workshop. Reserve priority allocation.',
  alternates: {
    canonical: `${siteUrl}/coming-soon`,
  },
  openGraph: {
    title: 'Pre-Order Allocation & Drop 01 | BEYOND HUMANS',
    description:
      'Custom-milled heavyweight organic cotton in architectural proportions. Strictly 150 individually numbered garments handcrafted in our in-house workshop.',
    url: `${siteUrl}/coming-soon`,
    siteName: 'BEYOND HUMANS',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pre-Order Allocation & Drop 01 | BEYOND HUMANS',
    description:
      'Custom-milled heavyweight organic cotton in architectural proportions. Strictly 150 individually numbered garments.',
  },
};

export default function ComingSoonLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

