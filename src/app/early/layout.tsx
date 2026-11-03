import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Priority Allocation | BEYOND HUMANS',
  description:
    'Private priority allocation request for BEYOND HUMANS Drop 01.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function EarlyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

