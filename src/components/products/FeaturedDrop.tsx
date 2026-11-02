'use client';

import React, { useState } from 'react';
import { Product } from '../../lib/commerce/types';
import ProductCard from './ProductCard';

const CATEGORIES = ['ALL', 'Tshirt', 'Shirts', 'Hoodies', 'Sweatshirts'];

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

  const filteredProducts = products.filter((p) =>
    matchCategory(p, activeCategory)
  );

  return (
    <section id="featured-drop" className="pt-8 sm:pt-10 md:pt-12 pb-16 sm:pb-24 md:pb-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto bg-[#FAF9F7]">
      {/* Category Filters */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-8 sm:mb-10 pb-4 border-b border-neutral-200/60">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2.5 rounded-full text-[11px] font-mono uppercase tracking-[0.2em] transition-all duration-300 ${
              activeCategory === cat
                ? 'bg-[#580D1A] text-white font-semibold shadow-md shadow-[#580D1A]/20'
                : 'bg-white border border-neutral-200 text-neutral-600 hover:border-[#580D1A] hover:text-[#580D1A]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 sm:py-20 border border-dashed border-neutral-300 rounded-base bg-white/50">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-500">
            No {activeCategory} garments currently in this drop
          </p>
          <button
            onClick={() => setActiveCategory('ALL')}
            className="mt-4 text-xs font-mono uppercase tracking-wider text-[#580D1A] underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            View All Garments
          </button>
        </div>
      )}
    </section>
  );
}
