import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondhumansshop.com';

export const metadata: Metadata = {
  title: {
    absolute: 'Creator Collaborations | BEYOND HUMANS',
  },
  description:
    'Discover the creator community at BEYOND HUMANS. We connect with fashion creators, fashion enthusiasts and creative minds who express individuality through style.',
  alternates: {
    canonical: `${siteUrl}/creators`,
  },
  openGraph: {
    title: 'Creator Collaborations | BEYOND HUMANS',
    description:
      'Discover the creator community at BEYOND HUMANS. We connect with fashion creators, fashion enthusiasts and creative minds who express individuality through style.',
    url: `${siteUrl}/creators`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Creator Collaborations | BEYOND HUMANS',
    description:
      'Discover the creator community at BEYOND HUMANS. We connect with fashion creators, fashion enthusiasts and creative minds who express individuality through style.',
  },
};

export default function CreatorsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

