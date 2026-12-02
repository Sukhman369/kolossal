'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { HeroBanner } from '../../lib/banners/medusa-banners';

const TICKER_ITEMS = [
  'COMPLIMENTARY EXPRESS DELIVERY ON ALL ORDERS',
  'USE CODE BEYONDHUMANS10 FOR 10% OFF YOUR ARCHIVE',
  'KOLOSSAL COLLECTION LIVE',
  'LIMITED NUMBERED SMALL-BATCH RUNS',
];

interface HeroBrandBannerProps {
  banners?: HeroBanner[];
}

export default function HeroBrandBanner({ banners = [] }: HeroBrandBannerProps) {
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const hasCustomBanners = banners.length > 0;

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length, isPaused]);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <section className="w-full bg-white pt-24 sm:pt-28 md:pt-32 pb-4 sm:pb-6 flex flex-col items-center justify-center overflow-hidden">
      {hasCustomBanners ? (
        <div
          className="w-full max-w-7xl px-4 sm:px-6 lg:px-12 mx-auto"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative w-full aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden bg-neutral-950 border border-neutral-200/80 shadow-lg group">
            {banners.map((banner, idx) => {
              const isCurrent = idx === activeIndex;
              const slideInner = (
                <>
                  {banner.mobile_image_url ? (
                    <>
                      <img
                        src={banner.mobile_image_url}
                        alt={banner.subtitle || banner.title}
                        className="sm:hidden w-full h-full object-cover object-center"
                      />
                      <img
                        src={banner.image_url}
                        alt={banner.subtitle || banner.title}
                        className="hidden sm:block w-full h-full object-cover object-center"
                      />
                    </>
                  ) : (
                    <img
                      src={banner.image_url}
                      alt={banner.subtitle || banner.title}
                      className="w-full h-full object-cover object-center"
                    />
                  )}
                </>
              );

              return (
                <div
                  key={banner.id}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {banner.link_url ? (
                    <Link href={banner.link_url} className="block w-full h-full">
                      {slideInner}
                    </Link>
                  ) : (
                    slideInner
                  )}
                </div>
              );
            })}

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous banner"
                  className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-[#580D1A] text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next banner"
                  className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-[#580D1A] text-white flex items-center justify-center backdrop-blur-sm transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/35 backdrop-blur-sm">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Go to banner ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === activeIndex ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        /* Default Brand Hero Graphic Display — Visible when no custom banners are active */
        <div className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 mx-auto flex items-center justify-center">
          <div
            className={`relative w-full max-w-4xl aspect-[1024/341] transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              mounted ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-[1.3] translate-y-2'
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
      )}

      {/* Full-width Infinite Architectural Announcement Ticker Marquee */}
      <div className="w-full mt-8 sm:mt-12 h-9 sm:h-10 bg-[#580D1A] text-[#FAF9F7] flex items-center overflow-hidden shadow-xs select-none relative">
        <div className="animate-marquee flex items-center whitespace-nowrap">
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
