'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';

export default function HomeReviews() {
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const widgetContainerRef = useRef<HTMLDivElement>(null);
  const [hasWidgetMounted, setHasWidgetMounted] = useState(false);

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

  // Monitor if a 3rd-party widget has dynamically injected elements
  useEffect(() => {
    if (!widgetContainerRef.current) return;
    const observer = new MutationObserver(() => {
      if (widgetContainerRef.current && widgetContainerRef.current.children.length > 0) {
        setHasWidgetMounted(true);
      }
    });

    observer.observe(widgetContainerRef.current, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className="py-16 sm:py-24 md:py-28 bg-white text-neutral-900 border-b border-neutral-200/80 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-10 sm:space-y-14">
        {/* Section Header */}
        <div
          className={`flex flex-col md:flex-row md:items-end justify-between gap-6 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-3">
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.25em] sm:tracking-[0.3em] text-[#580D1A] uppercase font-semibold block">
              PATRON DISPATCHES // SOCIAL PROOF
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight uppercase leading-[0.98] text-neutral-950">
              VERIFIED REVIEWS
            </h2>
          </div>

          {/* Google Rating Badge */}
          <div className="flex items-center space-x-3 p-3.5 sm:p-4 rounded-2xl bg-[#FAF9F7] border border-neutral-200/90 self-start md:self-auto">
            {/* Google "G" Icon */}
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>

            <div className="flex flex-col">
              <div className="flex items-center space-x-1.5">
                <span className="font-mono text-xs font-bold text-neutral-950">5.0</span>
                <div className="flex items-center space-x-0.5 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <span className="text-[10px] font-mono text-neutral-500 uppercase tracking-wider">
                Google Verified Reviews
              </span>
            </div>
          </div>
        </div>

        {/* Third-Party Google Reviews Mount Target */}
        <div
          ref={widgetContainerRef}
          id="google-reviews-container"
          className="w-full min-h-[140px]"
        >
          {/* Dynamic 3rd-party widget mounts here via script or API */}
        </div>

        {/* Elegant architectural placeholder (Visible until third-party API / widget renders content) */}
        {!hasWidgetMounted && (
          <div
            className={`p-8 sm:p-12 rounded-3xl bg-[#FAF9F7] border border-dashed border-neutral-300 text-center space-y-4 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white border border-neutral-200 shadow-xs text-neutral-400">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400/30" />
            </div>

            <div className="max-w-md mx-auto space-y-1.5">
              <h3 className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] font-semibold text-neutral-900">
                Google Reviews Integration Ready
              </h3>
              <p className="text-xs text-neutral-500 font-light leading-relaxed">
                Connect your Google Places API Key or third-party widget ID to display verified live patron testimonials directly from Google Maps.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
