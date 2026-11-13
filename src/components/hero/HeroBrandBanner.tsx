'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';

const TICKER_ITEMS = [
  'COMPLIMENTARY WORLDWIDE EXPRESS OVER ₹2500 / $250',
  'DROP 001 ARCHIVES LIVE',
  '500 GSM ORGANIC FRENCH TERRY',
  'CHANDIGARH WORKSHOP PROVENANCE',
  'PROPORTION OVER TRENDS',
  'LIMITED NUMBERED SMALL-BATCH RUNS',
  'ZERO COMPROMISE MATERIAL INTEGRITY',
];

export default function HeroBrandBanner() {
  const [mounted, setMounted] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Trigger smooth editorial entrance on mount
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  // Subtle 3D Gyro/Mouse Tilt Parallax (Desktop only)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    // Micro tilt: max ~3.5deg
    const rotateY = (x / (rect.width / 2)) * 4.5;
    const rotateX = -(y / (rect.height / 2)) * 4.5;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section className="w-full bg-white pt-24 sm:pt-28 md:pt-32 pb-4 sm:pb-6 flex flex-col items-center justify-center overflow-hidden">
      {/* Brand Hero Graphic Display with 3D Tilt & Entrance Settle */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-full max-w-6xl px-4 sm:px-6 lg:px-12 mx-auto flex items-center justify-center perspective-[1200px]"
      >
        <div
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: tilt.x === 0 && tilt.y === 0 ? 'transform 0.7s cubic-bezier(0.16, 1, 0.3, 1)' : 'transform 0.15s ease-out',
            willChange: 'transform',
          }}
          className={`relative w-full max-w-4xl aspect-[1024/341] transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            mounted
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-[1.04] translate-y-2'
          }`}
        >
          <Image
            src="/images/hero-brand-banner.png"
            alt="BEYOND HUMANS — Beyond Ordinary, Beyond Limits"
            fill
            priority
            className="object-contain object-center select-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.04)]"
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
