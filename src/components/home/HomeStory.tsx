'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, Compass } from 'lucide-react';

export default function HomeStory() {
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
      id="our-story"
      className="py-16 sm:py-24 md:py-32 bg-white text-neutral-900 overflow-hidden relative"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
        {/* Monolithic Editorial Story Container */}
        <div
          className={`relative rounded-3xl sm:rounded-[2.5rem] bg-[#FAF9F7] border border-neutral-200/90 p-8 sm:p-12 lg:p-16 overflow-hidden transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'opacity-100 translate-y-0 shadow-sm' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* Subtle Ambient Background Watermark */}
          <div className="absolute right-0 bottom-0 pointer-events-none select-none opacity-[0.03] translate-x-12 translate-y-12">
            <span className="text-[12rem] sm:text-[18rem] font-serif font-black tracking-tighter text-neutral-950">
              BH
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-center">
            {/* Left Column: Editorial Headline & Manifesto Excerpt */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8">
              <div className="space-y-3">
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#580D1A]/10 border border-[#580D1A]/20">
                  <Compass className="w-3.5 h-3.5 text-[#580D1A]" />
                  <span className="text-[10px] sm:text-[11px] font-mono tracking-[0.25em] text-[#580D1A] uppercase font-bold">
                    ORIGINS &bull; IN-HOUSE WORKSHOP
                  </span>
                </div>

                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight leading-[0.98] text-neutral-950">
                  LIMITED EDITIONS.
                  <br />
                  <span className="text-[#580D1A]">NO RESTOCKS.</span>
                </h2>
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm md:text-base text-neutral-700 font-light leading-relaxed max-w-2xl">
                <li className="flex items-start space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] mt-2 flex-shrink-0" />
                  <span>Independent in-house garment production.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] mt-2 flex-shrink-0" />
                  <span>Focus on long-lasting quality rather than fast-fashion trends.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] mt-2 flex-shrink-0" />
                  <span>Each garment is carefully handcrafted with attention to detail.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] mt-2 flex-shrink-0" />
                  <span>Made using custom-twisted organic cotton.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] mt-2 flex-shrink-0" />
                  <span>Designed for a structured fit, comfortable feel, and lasting shape.</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] mt-2 flex-shrink-0" />
                  <span>Created to withstand regular wear and maintain its quality over time.</span>
                </li>
              </ul>

              {/* Primary Hyperlink to Full Story */}
              <div className="pt-2">
                <Link
                  href="/about"
                  className="inline-flex items-center space-x-3 px-6 sm:px-8 py-3.5 sm:py-4 bg-[#580D1A] hover:bg-[#3a0811] text-white text-xs sm:text-sm font-mono uppercase tracking-[0.2em] font-semibold rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 group cursor-pointer"
                >
                  <span>Read The Full Story</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1.5" />
                </Link>
              </div>
            </div>

            {/* Right Column: 3 Provenance Metric Badges */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
              {/* Metric 01 */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#580D1A]/40 transition-colors shadow-xs">
                <span className="text-2xl sm:text-3xl font-black font-mono text-[#580D1A] block mb-1">
                  CUSTOMIZE
                </span>
                <h3 className="text-xs uppercase tracking-wider font-bold text-neutral-950 mb-1">
                  Organic Fabric
                </h3>
                <p className="text-[11px] text-neutral-500 font-light leading-relaxed">
                  Curated Exclusively from organic fabric to ensure Premium Quality with zero synthetic blends.
                </p>
              </div>

              {/* Metric 02 */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#580D1A]/40 transition-colors shadow-xs">
                <span className="text-2xl sm:text-3xl font-black font-mono text-[#580D1A] block mb-1">
                  LIMITED EDITIONS
                </span>
                <h3 className="text-xs uppercase tracking-wider font-bold text-neutral-950 mb-1">
                  Limited Numbered Runs
                </h3>
                <p className="text-[11px] text-neutral-500 font-light leading-relaxed">
                  Strict small-batch releases. Zero deadstock waste, no mass-market discounts.
                </p>
              </div>

              {/* Metric 03 */}
              <div className="p-5 sm:p-6 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#580D1A]/40 transition-colors shadow-xs">
                <span className="text-2xl sm:text-3xl font-black font-mono text-[#580D1A] block mb-1">
                  MADE TO LAST
                </span>
                <h3 className="text-xs uppercase tracking-wider font-bold text-neutral-950 mb-1">
                  In-House Workshop
                </h3>
                <p className="text-[11px] text-neutral-500 font-light leading-relaxed">
                  Handcrafted in our own workshop to meet the quality standards for our architectural vision.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

