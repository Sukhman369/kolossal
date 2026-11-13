'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Play, ArrowUpRight, Sparkles } from 'lucide-react';

function InstagramIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export interface UGCItem {
  id: string;
  creator?: string;
  garment?: string;
  aspectRatio?: string;
  videoSrc?: string;
  posterSrc?: string;
}

// Clean skeleton reels list (Ready for real video embeds)
const PLACEHOLDER_REELS: UGCItem[] = [
  { id: 'ugc-01' },
  { id: 'ugc-02' },
  { id: 'ugc-03' },
  { id: 'ugc-04' },
];

export default function HomeUGC({ reels = PLACEHOLDER_REELS }: { reels?: UGCItem[] }) {
  const [inView, setInView] = useState(false);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="community-ugc"
      className="py-16 sm:py-24 md:py-28 bg-[#FAF9F7] text-neutral-900 border-b border-neutral-200/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-10 sm:space-y-14">
        {/* Section Header */}
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-6 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] animate-pulse" />
              <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.25em] sm:tracking-[0.3em] text-[#580D1A] uppercase font-semibold block">
                COMMUNITY IN MOTION // UGC REELS
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight uppercase leading-[0.98] text-neutral-950">
              AS STYLED BY PATRONS
            </h2>
          </div>

          <div className="flex items-center space-x-3 self-start md:self-auto">
            <Link
              href="https://www.instagram.com/beyondhumans.bh/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-2 text-xs font-mono uppercase tracking-[0.18em] text-[#580D1A] hover:text-[#3a0811] transition-colors group font-semibold"
            >
              <InstagramIcon className="w-4 h-4" />
              <span>Tag @beyondhumans.bh to be featured</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* 9:16 Vertical Reel Grid (Mobile Horizontal Scroll / Desktop 4-col) */}
        <div
          id="ugc-videos-container"
          className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6"
        >
          {reels.map((item, idx) => (
            <div
              key={item.id}
              style={{
                transitionDelay: inView ? `${Math.min(idx * 80, 320)}ms` : '0ms',
              }}
              className={`group relative aspect-[9/16] rounded-2xl sm:rounded-3xl overflow-hidden bg-neutral-950 border border-neutral-200/90 shadow-xs transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(88,13,26,0.12)] hover:border-[#580D1A]/50 ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              }`}
            >
              {/* If Video Source is supplied */}
              {item.videoSrc ? (
                <video
                  src={item.videoSrc}
                  poster={item.posterSrc}
                  playsInline
                  loop
                  muted
                  controls={activeVideoId === item.id}
                  className="w-full h-full object-cover"
                />
              ) : (
                /* Pure Minimalist Video Skeleton Frame */
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-neutral-900 to-neutral-950 select-none">
                  {/* Subtle Centered Play Glyph */}
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/30 group-hover:scale-110 group-hover:text-white group-hover:bg-[#580D1A] group-hover:border-[#580D1A] transition-all duration-300 shadow-sm">
                    <Play className="w-4 h-4 sm:w-5 sm:h-5 ml-0.5 fill-current" />
                  </div>
                  {/* Subtle ambient light gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/[0.02] pointer-events-none" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Creator Onboarding Callout Banner */}
        <div
          className={`p-6 sm:p-8 rounded-2xl bg-white border border-neutral-200/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-1 flex items-start sm:items-center space-x-3.5">
            <div className="w-9 h-9 rounded-xl bg-[#580D1A]/10 text-[#580D1A] flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-[#580D1A]" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-950">
                Are you a creator or stylist?
              </h4>
              <p className="text-xs text-neutral-500 font-light">
                Submit your fit videos or tag <span className="font-mono text-[#580D1A] font-medium">#BeyondHumans</span> for seeding allocation in Drop 002.
              </p>
            </div>
          </div>

          <Link
            href="/creators"
            className="inline-flex items-center justify-center px-5 py-2.5 bg-neutral-950 hover:bg-[#580D1A] text-white text-[11px] font-mono uppercase tracking-[0.18em] rounded-xl transition-all self-start sm:self-auto flex-shrink-0 shadow-xs cursor-pointer"
          >
            <span>Creator Portal</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
