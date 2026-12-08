'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const LAUNCH_TIMESTAMP = new Date(
  process.env.NEXT_PUBLIC_LAUNCH_AT || '2026-12-20T18:00:00+05:30'
).getTime();

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLive: boolean;
}

function getTimeRemaining(): TimeRemaining {
  const diff = Math.max(0, LAUNCH_TIMESTAMP - Date.now());
  if (diff === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isLive: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isLive: false,
  };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export default function ComingSoonPage() {
  const [countdown, setCountdown] = useState<TimeRemaining | null>(null);

  useEffect(() => {
    setCountdown(getTimeRemaining());
    const interval = setInterval(() => {
      setCountdown(getTimeRemaining());
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div className="relative w-full min-h-screen min-h-[100dvh] flex flex-col justify-between items-center px-4 py-4 sm:px-8 sm:py-6 md:px-10 md:py-8 select-none transition-colors duration-500 overflow-x-hidden overflow-y-auto bg-[#FAF9F7] text-[#111111]">
      {/* Subtle deep ambient glow behind 3D element */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] sm:w-[700px] md:w-[850px] h-[500px] sm:h-[700px] md:h-[850px] rounded-full blur-[140px] pointer-events-none bg-[#580D1A]/[0.05]" />

      {/* ── Top Bar: Centered Monogram ── */}
      <header className="relative z-10 w-full flex items-center justify-center max-w-5xl flex-shrink-0 py-1">
        <div className="text-xs sm:text-sm md:text-base font-black tracking-[0.35em] sm:tracking-[0.4em] uppercase text-neutral-900">
          BEYOND HUMANS
        </div>
      </header>

      {/* ── Center Stage: Sculpted Star Monolith & Pre-Order Allocation ── */}
      <main className="relative z-10 w-full max-w-4xl flex-1 flex flex-col items-center justify-center my-auto py-2 sm:py-4">
        {/* Sculpted Star Emblem with elegant subtle levitation & atmospheric glow */}
        <div className="relative w-full h-[200px] xs:h-[240px] sm:h-[280px] md:h-[320px] lg:h-[350px] max-h-[38vh] flex items-center justify-center flex-shrink-0 select-none py-2">
          {/* Subtle radial back-light glow focused behind emblem center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-64 sm:h-64 rounded-full blur-[80px] pointer-events-none bg-[#580D1A]/10" />
          <img
            src="/images/brand-emblem.png"
            alt="BEYOND HUMANS Sculpted Emblem"
            className="relative z-10 w-auto h-full max-h-full object-contain filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.45)] transition-transform duration-700 animate-float"
          />
        </div>

        {/* Editorial Content */}
        <div className="text-center space-y-2 sm:space-y-2.5 max-w-md px-4 mt-1 sm:mt-2">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-light tracking-tight leading-tight text-neutral-950">
            Sign Up to Get Extra 10% Off
          </h1>
          <p className="text-xs sm:text-sm font-light leading-relaxed max-w-sm mx-auto text-neutral-600">
            Sign up for early access and be among the chosen ones to experience something &ldquo;Beyond ordinary, Beyond limits&rdquo;
          </p>
        </div>

        {/* Live Launch Countdown (anchored to fixed LAUNCH_TIMESTAMP) */}
        <div className="mt-4 sm:mt-5 px-4">
          {countdown?.isLive ? (
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border border-[#580D1A]/25 bg-[#580D1A]/[0.06] text-[11px] font-mono uppercase tracking-[0.25em] text-[#580D1A] font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] animate-pulse" />
              <span>Drop 01 Is Live</span>
            </div>
          ) : (
            <div
              className="inline-flex items-center divide-x divide-black/10 border border-black/10 bg-black/[0.02] rounded-xl px-2 py-2 sm:px-3 sm:py-2.5"
              aria-label="Countdown to launch"
            >
              {[
                { label: 'Days', value: countdown ? padTwo(countdown.days) : '--' },
                { label: 'Hrs', value: countdown ? padTwo(countdown.hours) : '--' },
                { label: 'Min', value: countdown ? padTwo(countdown.minutes) : '--' },
                { label: 'Sec', value: countdown ? padTwo(countdown.seconds) : '--' },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center px-3 sm:px-4 min-w-[54px] sm:min-w-[64px]"
                >
                  <span className="text-xl sm:text-2xl font-light tracking-tight tabular-nums text-neutral-950 leading-none">
                    {unit.value}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500 mt-1">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Fancy Pre-Order Registration Button redirecting to /early */}
        <div className="mt-4 sm:mt-6 pb-2">
          <Link
            href="/early"
            className="group relative inline-flex items-center space-x-3 px-7 sm:px-10 py-3 sm:py-3.5 rounded-full transition-all duration-500 font-medium text-xs sm:text-sm uppercase tracking-[0.2em] active:scale-95 shadow-xl bg-[#580D1A] hover:bg-[#3A0811] text-white border border-[#580D1A]/40 shadow-[0_4px_20px_rgba(88,13,26,0.25)] hover:shadow-[0_0_35px_rgba(88,13,26,0.4)]"
          >
            <span>Pre-Order Registration</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </main>

      {/* ── Minimal Bottom Provenance ── */}
      <footer className="relative z-10 w-full flex items-center justify-center max-w-5xl py-2 flex-shrink-0 text-[10px] sm:text-[11px] font-mono tracking-widest uppercase text-neutral-500">
        <span>IN-HOUSE WORKSHOP · BEYOND HUMANS APPAREL</span>
      </footer>
    </div>
  );
}
