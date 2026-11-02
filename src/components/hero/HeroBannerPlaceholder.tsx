'use client';

import Image from 'next/image';
import { useState, useEffect, useCallback } from 'react';

const SLIDES = [
  {
    id: 1,
    url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1440&q=85&fit=crop',
    alt: 'Hero Banner Slide 1 — Fashion Editorial',
  },
  {
    id: 2,
    url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1440&q=85&fit=crop',
    alt: 'Hero Banner Slide 2 — Streetwear Campaign',
  },
  {
    id: 3,
    url: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1440&q=85&fit=crop',
    alt: 'Hero Banner Slide 3 — Brand Campaign',
  },
];

const AUTO_PLAY_MS = 4500;

export default function HeroBannerPlaceholder() {
  const [current, setCurrent] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const goTo = useCallback(
    (index: number) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      setCurrent((index + SLIDES.length) % SLIDES.length);
      setTimeout(() => setIsTransitioning(false), 500);
    },
    [isTransitioning]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);

  // Auto-play
  useEffect(() => {
    const timer = setInterval(next, AUTO_PLAY_MS);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <section className="relative w-full h-[600px] sm:h-[520px] lg:h-[620px] overflow-hidden bg-neutral-900">
      {/* Slides */}
      {SLIDES.map((slide, i) => (
        <div
          key={slide.id}
          className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
            i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
          }`}
        >
          <Image
            src={slide.url}
            alt={slide.alt}
            fill
            priority={i === 0}
            className="object-cover object-center"
            sizes="100vw"
          />
        </div>
      ))}

      {/* Dot indicators */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`transition-all duration-300 rounded-full ${
              i === current
                ? 'w-6 h-1.5 bg-white'
                : 'w-1.5 h-1.5 bg-white/50 hover:bg-white/75'
            }`}
          />
        ))}
      </div>
    </section>
  );
}
