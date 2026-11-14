'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';

const TICKER_ITEMS = [
  'COMPLIMENTARY EXPRESS DELIVERY ON ALL ORDERS',
  'USE CODE ARCHIVE10 FOR 10% OFF YOUR ARCHIVE',
  'KOLOSSAL COLLECTION LIVE',
  'HEAVYWEIGHT ORGANIC FRENCH TERRY',
  'IN-HOUSE WORKSHOP · MADE TO LAST',
  'PROPORTION OVER TRENDS',
  'LIMITED NUMBERED SMALL-BATCH RUNS',
  'ZERO COMPROMISE MATERIAL INTEGRITY',
];

export default function HeroBrandBanner() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger smooth editorial entrance on mount
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="w-full bg-white pt-24 sm:pt-28 md:pt-32 pb-4 sm:pb-6 flex flex-col items-center justify-center overflow-hidden">
      {/* Brand Hero Graphic Display — Seamlessly Merged into Canvas with Cinematic Entrance */}
      <div className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 mx-auto flex items-center justify-center">
        <div
          className={`relative w-full max-w-4xl aspect-[1024/341] transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${mounted
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-[1.3] translate-y-2'
            }`}
        >
          <Image
            src="/images/hero-brand-banner.png"
            alt="BEYOND HUMANS — Beyond Ordinary, Beyond Limits"
            fill
            priority
            className="object-contain object-center select-none mix-blend-multiply"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1024px"
          />
        </div>
      </div>

      {/* Full-width Infinite Architectural Announcement Ticker Marquee */}
      <div className="w-full mt-8 sm:mt-12 h-9 sm:h-10 bg-[#580D1A] text-[#FAF9F7] flex items-center overflow-hidden shadow-xs select-none relative">
        <div className="animate-marquee flex items-center whitespace-nowrap">
          {/* Loop twice for seamless infinite scroll */}
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((text, idx) => (
            <div key={idx} className="flex items-center space-x-6 sm:space-x-8 px-3 sm:px-4">
              <span className="text-[10px] sm:text-[11px] md:text-xs font-mono tracking-[0.2em] sm:tracking-[0.26em] uppercase font-medium">
                {text}
              </span>
              <span className="text-[#FAF9F7]/40 text-xs font-bold select-none">&bull;</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
