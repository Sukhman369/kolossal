'use client';

import React, { useState, useEffect } from 'react';
import { Product } from '../../lib/commerce/types';
import ProductCard from './ProductCard';

const CATEGORIES = ['ALL', 'TSHIRT', 'SHIRTS', 'HOODIES', 'SWEATSHIRTS'];

function matchCategory(product: Product, targetCategory: string): boolean {
  if (targetCategory === 'ALL') return true;

  const target = targetCategory.toLowerCase().replace(/[-_\s]/g, '');
  const pCategory = (product.category || '').toLowerCase().replace(/[-_\s]/g, '');
  const pTitle = (product.title || '').toLowerCase().replace(/[-_\s]/g, '');

  if (target === 'tshirt') {
    return (
      pCategory === 'tshirt' ||
      pCategory === 'tshirts' ||
      pCategory === 'tee' ||
      pCategory === 'tees' ||
      pTitle.includes('tshirt') ||
      pTitle.includes('tee')
    );
  }

  if (target === 'shirts') {
    const isShirtCategory =
      (pCategory === 'shirt' || pCategory === 'shirts') &&
      !pCategory.includes('tshirt') &&
      !pCategory.includes('tee') &&
      !pCategory.includes('sweatshirt');

    const isShirtTitle =
      (pTitle.includes('shirt') || pTitle.includes('buttondown') || pTitle.includes('oxford')) &&
      !pTitle.includes('tshirt') &&
      !pTitle.includes('tee') &&
      !pTitle.includes('sweatshirt');

    return isShirtCategory || isShirtTitle;
  }

  if (target === 'hoodies') {
    return (
      pCategory === 'hoodie' ||
      pCategory === 'hoodies' ||
      pTitle.includes('hoodie')
    );
  }

  if (target === 'sweatshirts') {
    return (
      pCategory === 'sweatshirt' ||
      pCategory === 'sweatshirts' ||
      pTitle.includes('sweatshirt') ||
      pTitle.includes('crewneck')
    );
  }

  return pCategory === target || pCategory.includes(target);
}

export default function FeaturedDrop({ products }: { products: Product[] }) {
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [isCrossfading, setIsCrossfading] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = React.useRef<HTMLElement>(null);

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

  const handleCategoryChange = (cat: string) => {
    if (cat === activeCategory) return;
    setIsCrossfading(true);
    setTimeout(() => {
      setActiveCategory(cat);
      setIsCrossfading(false);
    }, 180);
  };

  const filteredProducts = products.filter((p) =>
    matchCategory(p, activeCategory)
  );

  return (
    <section
      ref={sectionRef}
      id="featured-drop"
      className="pt-6 sm:pt-8 md:pt-10 pb-16 sm:pb-24 md:pb-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto bg-white"
    >
      {/* Category Filter Pills (Minimalist style matching mockup) */}
      <div className="flex flex-wrap items-center justify-start gap-2 sm:gap-2.5 mb-8 sm:mb-10 pb-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-4 sm:px-5 py-2 sm:py-2 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] transition-all duration-300 cursor-pointer ${
              activeCategory === cat
                ? 'bg-[#580D1A] text-white font-semibold shadow-xs scale-[1.02]'
                : 'bg-white border border-neutral-200/90 text-neutral-600 hover:border-[#580D1A] hover:text-[#580D1A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid (3 Columns) with Staggered Scroll Entrance & Category Crossfade */}
      <div
        className={`transition-opacity duration-300 ease-out ${
          isCrossfading ? 'opacity-0 scale-[0.99]' : 'opacity-100 scale-100'
        }`}
      >
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-8">
            {filteredProducts.map((product, idx) => (
              <div
                key={product.id}
                style={{
                  transitionDelay: inView ? `${Math.min(idx * 75, 450)}ms` : '0ms',
                }}
                className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  inView
                    ? 'opacity-100 translate-y-0'
                    : 'opacity-0 translate-y-8'
                }`}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 sm:py-20 border border-dashed border-neutral-300 rounded-base bg-white/50">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-500">
              No {activeCategory} garments currently in this drop
            </p>
            <button
              onClick={() => handleCategoryChange('ALL')}
              className="mt-4 text-xs font-mono uppercase tracking-wider text-[#580D1A] underline underline-offset-4 hover:opacity-80 transition-opacity cursor-pointer"
            >
              View All Garments
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
