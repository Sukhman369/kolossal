'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Navbar from './Navbar';
import CartDrawer from '../cart/CartDrawer';
import Footer from './Footer';
import { pageview } from '../../lib/analytics/meta-pixel';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isPreviewUnlocked, setIsPreviewUnlocked] = useState(false);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      setIsPreviewUnlocked(document.cookie.includes('bh_store_preview='));
    }
  }, [pathname]);

  // Track Meta Pixel SPA route transitions
  useEffect(() => {
    pageview();
  }, [pathname]);

  const isComingSoonMode = process.env.NEXT_PUBLIC_COMING_SOON_MODE === 'true';
  const isGatekept = isComingSoonMode && !isPreviewUnlocked;

  const isStandalone = pathname === '/coming-soon' || pathname === '/early' || isGatekept;

  if (isStandalone) {
    return <main className="w-full min-h-screen">{children}</main>;
  }

  return (
    <>
      <Navbar />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
