'use client';

import React, { useState, useEffect, useRef } from 'react';

function GsmCounter({ inView }: { inView: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frameId: number;
    const end = 500;
    const duration = 1100;
    const startTime = performance.now();

    const update = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Fast start, smooth architectural deceleration (easeOutExpo)
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.floor(eased * end);
      setCount(current);

      if (progress < 1) {
        frameId = requestAnimationFrame(update);
      }
    };

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [inView]);

  return <span>{count.toString().padStart(3, '0')}</span>;
}

export default function BrandManifesto() {
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="py-16 sm:py-24 md:py-32 border-y border-neutral-200/80 bg-white text-neutral-900 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-12 sm:space-y-20">
        {/* Editorial Heading with Scroll Reveal */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="lg:col-span-4">
            <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.25em] sm:tracking-[0.3em] text-[#580D1A] uppercase font-semibold block mb-2 sm:mb-3">
              THE BRAND MANIFESTO
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tighter uppercase leading-[0.95] text-neutral-950">
              PROPORTION<br />OVER TRENDS.
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-4 sm:space-y-6 text-neutral-600 font-light text-sm sm:text-base md:text-lg leading-relaxed">
            <p>
              Beyond Humans is an independent architectural clothing label founded on the refusal of ephemeral fast-fashion cycles. We view garments as habitable structures—engineered with extreme attention to detail, brutalist silhouettes and with an idea to represent the tradition, culture, meaning of life inspired by the thoughts of humans of past, present and future through the designs to age gracefully over decades.
            </p>
            <p className="text-xs sm:text-sm text-[#580D1A] font-mono tracking-wide font-medium">
              Milled in limited small-batch runs. No seasonal markdowns. Every piece is numbered.
            </p>
          </div>
        </div>

        {/* 3 Pillars Grid with Staggered Cascades & Interactive Micro-Lift */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pt-6 sm:pt-8 border-t border-neutral-200/80">
          {/* Pillar 01 */}
          <div
            style={{ transitionDelay: inView ? '100ms' : '0ms' }}
            className={`space-y-3 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#FAF9F7] border border-neutral-200/80 hover:border-[#580D1A]/50 hover:shadow-[0_20px_40px_rgba(88,13,26,0.08)] hover:-translate-y-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              inView
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-10'
            }`}
          >
            <span className="text-xs font-mono text-[#580D1A] font-bold">01 // MATERIAL WEIGHT</span>
            <h3 className="text-lg font-bold uppercase tracking-wider text-neutral-950 flex items-center space-x-1.5">
              <span className="font-mono text-[#580D1A]"><GsmCounter inView={inView} /></span>
              <span>GSM French Terry</span>
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-light">
              Custom-twisted organic cotton fibres looped at maximum gauge for a structured, non-collapsing drape that shields against the elements.
            </p>
          </div>

          {/* Pillar 02 */}
          <div
            style={{ transitionDelay: inView ? '250ms' : '0ms' }}
            className={`space-y-3 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#FAF9F7] border border-neutral-200/80 hover:border-[#580D1A]/50 hover:shadow-[0_20px_40px_rgba(88,13,26,0.08)] hover:-translate-y-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              inView
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-10'
            }`}
          >
            <span className="text-xs font-mono text-[#580D1A] font-bold">02 // ARCHITECTURAL OVERSIZE</span>
            <h3 className="text-lg font-bold uppercase tracking-wider text-neutral-950">Pattern Engineering</h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-light">
              Extreme drop-shoulder ratios paired with mathematically balanced sleeve lengths and cropped hems to elongate the wearer&apos;s silhouette.
            </p>
          </div>

          {/* Pillar 03 */}
          <div
            style={{ transitionDelay: inView ? '400ms' : '0ms' }}
            className={`space-y-3 p-6 sm:p-8 rounded-2xl sm:rounded-3xl bg-[#FAF9F7] border border-neutral-200/80 hover:border-[#580D1A]/50 hover:shadow-[0_20px_40px_rgba(88,13,26,0.08)] hover:-translate-y-2 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              inView
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-10'
            }`}
          >
            <span className="text-xs font-mono text-[#580D1A] font-bold">03 // PROVENANCE</span>
            <h3 className="text-lg font-bold uppercase tracking-wider text-neutral-950">Ethical Craftsmanship</h3>
            <p className="text-xs text-neutral-600 leading-relaxed font-light">
              Crafted at our workshop in Industrial Area, Chandigarh, India with complete trace-to-farm supply chain verification.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
