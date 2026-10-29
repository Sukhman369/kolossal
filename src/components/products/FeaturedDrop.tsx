'use client';

import React, { useState } from 'react';
import { Product } from '../../lib/commerce/types';
import ProductCard from './ProductCard';

export default function FeaturedDrop({ products }: { products: Product[] }) {
  const [activeCategory, setActiveCategory] = useState('ALL');

  const categories = ['ALL', 'OUTERWEAR', 'HOODIES', 'PANTS', 'TEES', 'ACCESSORIES'];

  const filteredProducts = activeCategory === 'ALL'
    ? products
    : products.filter(
        (p) => p.category.toUpperCase() === activeCategory.toUpperCase()
      );

  return (
    <section id="featured-drop" className="pt-8 sm:pt-10 md:pt-12 pb-16 sm:pb-24 md:pb-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto bg-[#FAF9F7]">
      {/* Category Filters */}
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-8 sm:mb-10 pb-4 border-b border-neutral-200/60">
        {categories.map((cat) => (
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
