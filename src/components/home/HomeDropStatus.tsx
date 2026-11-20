'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Lock, Sparkles, AlertCircle } from 'lucide-react';

interface HomeDropStatusProps {
  dropName?: string;
  totalUnits?: number;
  claimedUnits?: number;
  claimedPercent?: number;
}

export default function HomeDropStatus({
  dropName = 'KOLOSSAL COLLECTION',
  totalUnits = 380,
  claimedUnits: propClaimedUnits,
  claimedPercent: propClaimedPercent,
}: HomeDropStatusProps) {
  const [inView, setInView] = useState(false);
  const [progressWidth, setProgressWidth] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);

  const claimedUnits = propClaimedUnits !== undefined
    ? propClaimedUnits
    : (propClaimedPercent !== undefined ? Math.round((totalUnits * propClaimedPercent) / 100) : 222);
  const claimedPercent = propClaimedPercent !== undefined
    ? propClaimedPercent
    : Math.round((claimedUnits / totalUnits) * 100);
  const remainingUnits = totalUnits - claimedUnits;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          // Trigger smooth architectural progress bar fill on scroll
          setTimeout(() => {
            setProgressWidth(claimedPercent);
          }, 250);
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, [claimedPercent]);

  return (
    <div
      ref={sectionRef}
      id="drop-allocation-status"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 -mt-4 sm:-mt-6 pb-12 sm:pb-16 select-none"
    >
      <div
        className={`rounded-2xl sm:rounded-3xl bg-[#FAF9F7] border border-neutral-200/90 p-5 sm:p-7 space-y-4 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-xs ${
          inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
        }`}
      >
        {/* Top Telemetry Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
          {/* Live Indicator & Drop Badge */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2 px-2.5 py-1 rounded-full bg-white border border-neutral-200 shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#580D1A] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#580D1A]" />
              </span>
              <span className="text-[10px] tracking-widest uppercase font-bold text-neutral-900">
                LIVE ALLOCATION
              </span>
            </div>

            <span className="text-neutral-400 font-light hidden sm:inline">&bull;</span>

            <span className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold">
              {dropName}
            </span>
          </div>

          {/* Allocation Statistics */}
          <div className="flex items-center space-x-4 text-[11px]">
            <span className="text-neutral-500 font-light">
              RESERVED:{' '}
              <strong className="text-neutral-950 font-bold">{claimedUnits} / {totalUnits}</strong>
            </span>
            <span className="text-neutral-300 font-light">&bull;</span>
            <span className="text-[#580D1A] font-bold tracking-wider">
              {claimedPercent}% CLAIMED
            </span>
          </div>
        </div>

        {/* Architectural Progress Track */}
        <div className="relative w-full h-2 sm:h-2.5 bg-white rounded-full overflow-hidden border border-neutral-200/80 p-0.5 shadow-inner">
          <div
            style={{
              width: `${progressWidth}%`,
              transition: 'width 1.3s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="h-full bg-[#580D1A] rounded-full relative overflow-hidden"
          >
            {/* Subtle light shimmer along progress line */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-pulse" />
          </div>
        </div>

        {/* Bottom Protocol Notice */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono text-neutral-500 pt-1">
          <div className="flex items-center space-x-2">
            <Lock className="w-3.5 h-3.5 text-[#580D1A] flex-shrink-0" />
            <span>
              <strong className="text-neutral-800 font-semibold">{remainingUnits} numbered pieces</strong> remaining across all silhouettes.
            </span>
          </div>

          <span className="text-neutral-500 sm:text-right uppercase tracking-wider">
            Zero re-runs &bull; Vault locks upon allocation depletion
          </span>
        </div>
      </div>
    </div>
  );
}

