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
  creator: string;
  garment: string;
  aspectRatio?: string;
  videoSrc?: string;
  posterSrc?: string;
}

// Configurable UGC reels list (Ready for your real MP4 or Reel embeds)
const PLACEHOLDER_REELS: UGCItem[] = [
  {
    id: 'ugc-01',
    creator: '@beyondhumans.bh',
    garment: '500 GSM Heavyweight Hoodie // Black',
  },
  {
    id: 'ugc-02',
    creator: '@patron.archive',
    garment: 'Architectural Boxy Tee // White',
  },
  {
    id: 'ugc-03',
    creator: '@brutalist.fit',
    garment: '500 GSM French Terry Drop Silhouette',
  },
  {
    id: 'ugc-04',
    creator: '@raw.streetwear',
    garment: 'Drop 001 Small-Batch Edition',
  },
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
                /* Architectural Placeholder Canvas */
                <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5 bg-gradient-to-b from-neutral-900/90 via-neutral-950 to-black select-none">
                  {/* Top Bar: Brand Handle & Badge */}
                  <div className="flex items-center justify-between z-10">
                    <span className="text-[9px] sm:text-[10px] font-mono tracking-wider uppercase text-neutral-400 bg-white/10 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
                      REEL #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] text-[#FAF9F7]/70 font-mono">
                      9:16 HD
                    </span>
                  </div>

                  {/* Center: Play Trigger Placeholder with Ripple */}
                  <div className="flex flex-col items-center justify-center space-y-3 z-10">
                    <div className="relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white group-hover:scale-110 group-hover:bg-[#580D1A] group-hover:border-[#580D1A] transition-all duration-300">
                      <Play className="w-5 h-5 ml-0.5 fill-white text-white" />
                      <span className="absolute inset-0 rounded-full border border-white/20 animate-ping opacity-30" />
                    </div>
                    <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-400 group-hover:text-white transition-colors">
                      Video Slot Ready
                    </span>
                  </div>

                  {/* Bottom: Creator & Garment Info */}
                  <div className="space-y-1.5 z-10 pt-4 border-t border-white/10">
                    <p className="text-[10px] sm:text-xs font-mono font-semibold text-white truncate">
                      {item.creator}
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-neutral-400 font-light truncate">
                      {item.garment}
                    </p>
                  </div>

                  {/* Subtle Background Glow Accent on Hover */}
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-[#580D1A]/30 rounded-full blur-2xl group-hover:bg-[#580D1A]/50 transition-all duration-500 pointer-events-none" />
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
