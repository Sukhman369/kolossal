'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Check, X, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface ComparisonRow {
  dimension: string;
  metric: string;
  beyondHumans: {
    title: string;
    detail: string;
    superior: boolean;
  };
  market: {
    title: string;
    detail: string;
    superior: boolean;
  };
}

const COMPARISON_DATA: ComparisonRow[] = [
  {
    dimension: 'FABRIC WEIGHT & KNIT',
    metric: 'Density & Thickness',
    beyondHumans: {
      title: 'Custom Heavyweight French Terry',
      detail: 'Dense circular loom knit that holds a structured, non-collapsing architectural silhouette.',
      superior: true,
    },
    market: {
      title: 'Flimsy Lightweight Fleece Blanks',
      detail: 'Thin promotional fleece that collapses, sags, and loses silhouette after few washes.',
      superior: false,
    },
  },
  {
    dimension: 'FIBER INTEGRITY',
    metric: 'Material Purity',
    beyondHumans: {
      title: '100% GOTS Certified Rain-Fed Cotton',
      detail: 'Pure natural organic long-staple fibers. Zero synthetic polyester blends; maximum thermal breathability.',
      superior: true,
    },
    market: {
      title: 'Poly-Cotton Blends (60/40)',
      detail: 'Cheap petroleum-based polyester mix prone to heat trapping, fuzz, and heavy micro-pilling.',
      superior: false,
    },
  },
  {
    dimension: 'SILHOUETTE PATTERNING',
    metric: 'Cut Engineering',
    beyondHumans: {
      title: 'Bespoke Brutalist Geometry',
      detail: 'Mathematically calculated drop-shoulder ratios, elongated sleeve lines, and structured cropped hems.',
      superior: true,
    },
    market: {
      title: 'Generic Mass-Market Blanks',
      detail: 'Tubular, one-size-fits-all factory patterns with zero architectural intention.',
      superior: false,
    },
  },
  {
    dimension: 'PRODUCTION ETHOS',
    metric: 'Batch Philosophy',
    beyondHumans: {
      title: 'Disciplined Small-Batch Capsules',
      detail: 'Strictly limited runs. Numbered releases with zero deadstock overproduction and no fire sales.',
      superior: true,
    },
    market: {
      title: 'Mass Overproduction Cycles',
      detail: 'Tens of thousands produced cheaply; unsold stock liquidated in 70% off bargain bins or landfills.',
      superior: false,
    },
  },
  {
    dimension: 'PROVENANCE & CRAFT',
    metric: 'Supply Chain',
    beyondHumans: {
      title: 'In-House Workshop',
      detail: 'Handcrafted in our own in-house workshop to meet the quality standards of our vision. Complete trace-to-farm supply chain and ethical living wages.',
      superior: true,
    },
    market: {
      title: 'Opaque Third-Party Sweatshops',
      detail: 'Unregulated multi-tier subcontracting with anonymous mass production and minimal oversight.',
      superior: false,
    },
  },
  {
    dimension: 'SEAM REINFORCEMENT',
    metric: 'Construction Quality',
    beyondHumans: {
      title: 'Heavy-Gauge Twin-Needle Binding',
      detail: 'Industrial-grade ribbing and reinforced stress seams engineered to endure years of daily wear.',
      superior: true,
    },
    market: {
      title: 'Single-Stitch Overlock',
      detail: 'Weak edge threads prone to unraveling and collar rippling after machine drying.',
      superior: false,
    },
  },
  {
    dimension: 'LIFESPAN & PATINA',
    metric: 'Aging Gracefully',
    beyondHumans: {
      title: 'Decade-Spanning Longevity',
      detail: 'Heavyweight organic cotton softens with age, developing a rich vintage patina while retaining its shape.',
      superior: true,
    },
    market: {
      title: 'Single-Season Disposable',
      detail: 'Fast-fashion cycle built to fade, shrink, and be replaced within 3 to 6 months.',
      superior: false,
    },
  },
];

export default function HomeComparison() {
  const [inView, setInView] = useState(false);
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
      id="fabric-comparison"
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
              TECHNICAL SPECIFICATIONS // BENCHMARK
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight uppercase leading-[0.98] text-neutral-950">
              MATERIAL INTEGRITY
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-neutral-500 font-light max-w-md leading-relaxed">
            We engineer garments as long-term architectural structures. See how our heavyweight craftsmanship compares to standard commercial streetwear.
          </p>
        </div>

        {/* Mobile View: Vertical Comparison Cards (Zero Scroll Trap, 100% Smooth Scrolling) */}
        <div className="md:hidden space-y-4">
          {COMPARISON_DATA.map((row, idx) => (
            <div
              key={row.dimension}
              style={{
                transitionDelay: inView ? `${Math.min(idx * 40, 280)}ms` : '0ms',
              }}
              className={`rounded-2xl border border-neutral-200/90 bg-[#FAF9F7] overflow-hidden p-4 space-y-3 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-xs ${
                inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
              }`}
            >
              {/* Header */}
              <div className="border-b border-neutral-200/80 pb-2.5">
                <span className="text-[10px] font-mono font-bold text-[#580D1A] tracking-[0.2em] uppercase block">
                  {String(idx + 1).padStart(2, '0')} // {row.dimension}
                </span>
                <span className="text-xs font-semibold text-neutral-900 block mt-0.5">
                  {row.metric}
                </span>
              </div>

              {/* Beyond Humans (Superior) */}
              <div className="p-3.5 rounded-xl bg-white border border-[#580D1A]/25 shadow-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-[#580D1A] font-bold tracking-widest uppercase">
                    BEYOND HUMANS (HEAVYWEIGHT)
                  </span>
                  <div className="w-4 h-4 rounded-full bg-[#580D1A]/10 text-[#580D1A] flex items-center justify-center">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                  </div>
                </div>
                <h4 className="text-xs font-bold uppercase text-neutral-950">
                  {row.beyondHumans.title}
                </h4>
                <p className="text-[11px] text-neutral-600 font-light leading-relaxed">
                  {row.beyondHumans.detail}
                </p>
              </div>

              {/* Standard Market (Inferior) */}
              <div className="p-3.5 rounded-xl bg-neutral-100/70 border border-neutral-200/60 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-neutral-500 font-medium tracking-wider uppercase">
                    STANDARD FAST FASHION
                  </span>
                  <div className="w-4 h-4 rounded-full bg-neutral-200 text-neutral-500 flex items-center justify-center">
                    <X className="w-3 h-3 stroke-[2.5]" />
                  </div>
                </div>
                <h4 className="text-xs font-medium uppercase text-neutral-700">
                  {row.market.title}
                </h4>
                <p className="text-[11px] text-neutral-500 font-light leading-relaxed">
                  {row.market.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop View: Full 12-Column Architectural Matrix */}
        <div className="hidden md:block w-full rounded-2xl sm:rounded-3xl border border-neutral-200/90 overflow-hidden bg-[#FAF9F7] shadow-xs">
          {/* Table Header Row */}
          <div className="grid grid-cols-12 bg-white border-b border-neutral-200/90 text-xs font-mono uppercase tracking-[0.18em]">
            <div className="col-span-4 p-4 sm:p-6 text-neutral-500 font-semibold flex items-center">
              <span>SPECIFICATION</span>
            </div>

            {/* BEYOND HUMANS Column Header */}
            <div className="col-span-4 p-4 sm:p-6 bg-[#580D1A] text-white flex items-center justify-between border-x border-[#580D1A] shadow-inner">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-[#FAF9F7]/80 tracking-[0.22em] font-medium">
                  ARCHITECTURAL STANDARD
                </span>
                <span className="text-sm sm:text-base font-black tracking-wider text-white">
                  BEYOND HUMANS
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[9px] font-bold tracking-widest text-white uppercase select-none">
                HEAVYWEIGHT
              </span>
            </div>

            {/* Standard Market Column Header */}
            <div className="col-span-4 p-4 sm:p-6 text-neutral-500 font-semibold flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-neutral-400 tracking-wider">
                  FAST FASHION
                </span>
                <span className="text-sm sm:text-base font-bold text-neutral-600">
                  Standard Market
                </span>
              </div>
              <span className="text-[9px] text-neutral-400 font-mono uppercase tracking-wider">
                LIGHTWEIGHT
              </span>
            </div>
          </div>

          {/* Comparison Rows */}
          <div className="divide-y divide-neutral-200/80">
            {COMPARISON_DATA.map((row, idx) => (
              <div
                key={row.dimension}
                style={{
                  transitionDelay: inView ? `${Math.min(idx * 50, 350)}ms` : '0ms',
                }}
                className={`grid grid-cols-12 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                }`}
              >
                {/* Metric / Dimension Label */}
                <div className="col-span-4 p-4 sm:p-6 bg-[#FAF9F7] flex flex-col justify-center space-y-1">
                  <span className="text-[10px] font-mono font-bold text-[#580D1A] tracking-[0.2em] uppercase">
                    {row.dimension}
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-neutral-900">
                    {row.metric}
                  </span>
                </div>

                {/* Beyond Humans Column */}
                <div className="col-span-4 p-4 sm:p-6 bg-white border-x border-neutral-200/90 flex flex-col justify-center space-y-2 relative group hover:bg-[#FAF9F7] transition-colors">
                  <div className="flex items-start space-x-2.5">
                    <div className="w-5 h-5 rounded-full bg-[#580D1A]/10 text-[#580D1A] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-neutral-950 uppercase tracking-tight">
                      {row.beyondHumans.title}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-neutral-600 font-light leading-relaxed pl-7">
                    {row.beyondHumans.detail}
                  </p>
                </div>

                {/* Standard Market Column */}
                <div className="col-span-4 p-4 sm:p-6 bg-[#FAF9F7]/70 flex flex-col justify-center space-y-2 text-neutral-500">
                  <div className="flex items-start space-x-2.5">
                    <div className="w-5 h-5 rounded-full bg-neutral-200/80 text-neutral-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <X className="w-3.5 h-3.5 stroke-[2.5]" />
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-neutral-700 uppercase tracking-tight">
                      {row.market.title}
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-neutral-500 font-light leading-relaxed pl-7">
                    {row.market.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Guarantee Banner */}
        <div
          className={`p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#580D1A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="space-y-1.5 max-w-xl">
            <span className="text-[10px] font-mono tracking-[0.25em] text-[#FAF9F7]/70 uppercase font-semibold">
              THE BEYOND HUMANS PLEDGE
            </span>
            <h3 className="text-lg sm:text-xl font-bold uppercase tracking-tight text-white">
              Zero compromises on raw yarn, weight, or craftsmanship.
            </h3>
            <p className="text-xs text-[#FAF9F7]/80 font-light leading-relaxed">
              Every piece in the Kolossal Collection is numbered and milled for structured brutalist silhouettes designed to age gracefully over decades.
            </p>
          </div>

          <Link
            href="/collections"
            className="inline-flex items-center justify-center space-x-2 px-6 py-3 bg-white text-[#580D1A] hover:bg-[#FAF9F7] text-xs font-mono uppercase tracking-[0.2em] font-bold rounded-xl transition-all self-start sm:self-auto flex-shrink-0 shadow-lg group cursor-pointer"
          >
            <span>Explore Kolossal Collection</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}

