'use client';

import React from 'react';
import Image from 'next/image';

export default function HeroBrandBanner() {
  return (
    <section className="w-full bg-white pt-24 sm:pt-28 md:pt-32 pb-4 sm:pb-6 flex flex-col items-center justify-center">
      {/* Brand Hero Graphic Display */}
      <div className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 mx-auto flex items-center justify-center">
        <div className="relative w-full max-w-4xl aspect-[1024/341]">
          <Image
            src="/images/hero-brand-banner.png"
            alt="BEYOND HUMANS — Beyond Ordinary, Beyond Limits"
            fill
            priority
            className="object-contain object-center select-none"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1024px"
          />
        </div>
      </div>

      {/* Full-width Announcement Ribbon Divider */}
      <div className="w-full mt-8 sm:mt-12 h-9 sm:h-10 bg-[#580D1A] text-[#FAF9F7] flex items-center justify-center px-4 shadow-xs select-none">
        <p className="text-[10px] sm:text-[11px] md:text-xs font-mono tracking-[0.2em] sm:tracking-[0.26em] uppercase font-medium text-center truncate sm:whitespace-normal">
          COMPLIMENTARY WORLDWIDE EXPRESS OVER $250 &bull; DROP 001 ARCHIVES LIVE
        </p>
      </div>
    </section>
  );
}
