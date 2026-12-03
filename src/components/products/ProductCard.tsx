'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product, formatPrice } from '../../lib/commerce';
import { useCart } from '../../context/CartContext';
import { Plus, Check } from 'lucide-react';

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, isAdding } = useCart();
  const [added, setAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || 'M');

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultVariant = product.variants[0];

    await addItem({
      productId: product.id,
      variantId: defaultVariant?.id || `${product.id}_${selectedSize}`,
      title: product.title,
      variantTitle: `${product.colors?.[0] || 'Core'} / ${selectedSize}`,
      quantity: 1,
      price: product.price,
      image: product.images[0]?.url,
      size: selectedSize,
      color: product.colors?.[0],
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="group relative flex flex-col space-y-2 sm:space-y-3 select-none">
      {/* Product Image Frame (Clean studio card matching mockup) */}
      <Link
        href={`/products/${product.handle}`}
        className="relative aspect-[4/5] w-full overflow-hidden rounded-xl sm:rounded-2xl bg-[#FAF9F7] border border-neutral-200/90 transition-all duration-500 ease-out group-hover:border-[#580D1A]/50 group-hover:shadow-[0_16px_36px_rgba(88,13,26,0.08)] sm:group-hover:-translate-y-1.5 flex items-center justify-center p-3 sm:p-8 block"
      >
        {/* Badge */}
        {product.badge && (
          <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-10 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#580D1A] text-white text-[8px] sm:text-[9px] font-mono uppercase tracking-[0.16em] sm:tracking-[0.2em] font-semibold shadow-xs">
            {product.badge}
          </div>
        )}

        {/* Primary Garment Image */}
        <img
          src={product.images[0]?.url}
          alt={product.images[0]?.altText || product.title}
          className={`h-full w-full object-contain object-center transition-all duration-700 ease-out group-hover:scale-105 ${
            product.images[1] ? 'group-hover:opacity-0' : ''
          }`}
          loading="lazy"
        />

        {/* Secondary Angle / Back Graphic Reveal on Hover */}
        {product.images[1] && (
          <img
            src={product.images[1]?.url}
            alt={product.images[1]?.altText || `${product.title} back view`}
            className="absolute inset-0 h-full w-full object-contain object-center opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105 p-6 sm:p-8"
            loading="lazy"
          />
        )}

        {/* Hover Quick Add Overlay (Desktop) */}
        <div className="hidden sm:block absolute inset-x-3.5 bottom-3.5 z-10 opacity-0 group-hover:opacity-100 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] translate-y-3 group-hover:translate-y-0">
          <button
            onClick={handleQuickAdd}
            disabled={isAdding}
            className="w-full py-3 px-4 bg-[#580D1A] hover:bg-[#3F0712] text-white text-[11px] font-semibold uppercase tracking-[0.18em] rounded-xl shadow-lg flex items-center justify-center space-x-2 transition-transform active:scale-95 cursor-pointer"
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{product.badge?.toUpperCase() === 'PRE-ORDER' ? 'Pre-Order' : 'Quick Add'} &bull; {formatPrice(product.price.amount, product.price.currencyCode)}</span>
              </>
            )}
          </button>
        </div>
      </Link>

      {/* Product Details */}
      <div className="flex flex-col space-y-1 px-0.5 sm:px-1">
        {/* Mobile Compact Layout (Title, Price & + Quick Add matching 2-col reference) */}
        <div className="flex sm:hidden items-start justify-between gap-2">
          <Link href={`/products/${product.handle}`} className="min-w-0 flex-1">
            <h3 className="text-[11px] uppercase tracking-[0.08em] font-semibold text-neutral-900 truncate">
              {product.title}
            </h3>
            <span className="text-[11px] font-mono text-neutral-600 block mt-0.5">
              {formatPrice(product.price.amount, product.price.currencyCode)}
            </span>
          </Link>
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={isAdding}
            aria-label={`Quick add ${product.title}`}
            className="w-7 h-7 shrink-0 flex items-center justify-center rounded-full text-neutral-700 hover:text-[#580D1A] hover:bg-neutral-100 transition-colors cursor-pointer"
          >
            {added ? <Check className="w-3.5 h-3.5 text-[#580D1A]" /> : <Plus className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Desktop Layout (Title on Left, Price on Right + Subtitle + Sizes) */}
        <div className="hidden sm:flex justify-between items-baseline gap-2">
          <Link href={`/products/${product.handle}`} className="truncate">
            <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-neutral-900 group-hover:text-[#580D1A] transition-colors truncate">
              {product.title}
            </h3>
          </Link>
          <span className="text-xs font-mono font-medium text-neutral-900 flex-shrink-0">
            {formatPrice(product.price.amount, product.price.currencyCode)}
          </span>
        </div>

        {product.subtitle && (
          <p className="hidden sm:block text-[11px] font-mono text-neutral-500 tracking-wide">
            {product.subtitle}
          </p>
        )}

        {/* Available Sizes / Colors Preview (Desktop) */}
        <div className="hidden sm:flex items-center justify-between pt-1.5 text-[10px] font-mono text-neutral-500">
          <div className="flex items-center space-x-1.5">
            {product.sizes?.map((size) => (
              <button
                key={size}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSize(size);
                }}
                className={`px-2 py-0.5 rounded-md border transition-colors ${
                  selectedSize === size
                    ? 'border-[#580D1A] text-[#580D1A] bg-[#580D1A]/10 font-bold'
                    : 'border-neutral-200 hover:border-[#580D1A]/40 text-neutral-600'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <span className="text-neutral-500">{product.colors?.[0]}</span>
        </div>
      </div>
    </div>
  );
}
