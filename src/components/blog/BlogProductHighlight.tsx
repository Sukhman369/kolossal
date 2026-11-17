import React from 'react';
import Link from 'next/link';
import { MOCK_PRODUCTS } from '../../lib/commerce/mock-data';
import { ArrowUpRight, Sparkles } from 'lucide-react';

interface BlogProductHighlightProps {
  productHandles: string[];
}

export default function BlogProductHighlight({ productHandles }: BlogProductHighlightProps) {
  if (!productHandles || productHandles.length === 0) return null;

  // Resolve products from mock catalog
  const products = productHandles
    .map((handle) => MOCK_PRODUCTS.find((p) => p.handle === handle))
    .filter(Boolean);

  if (products.length === 0) return null;

  const formatPrice = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <aside className="my-12 sm:my-16 p-6 sm:p-8 bg-snoov-sand border border-snoov-border rounded-sm">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-snoov-border">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#580D1A]" />
          <h4 className="text-xs sm:text-sm font-mono uppercase tracking-[0.2em] font-semibold text-snoov-charcoal">
            Garments Engineered In This Story
          </h4>
        </div>
        <span className="text-[10px] font-mono text-snoov-muted uppercase tracking-widest hidden sm:inline-block">
          Drop 01 Allocation
        </span>
      </div>

      {/* Product List Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {products.map((product) => {
          if (!product) return null;
          const imageUrl = product.images?.[0]?.url;

          return (
            <div
              key={product.id}
              className="group bg-snoov-canvas border border-snoov-border hover:border-snoov-charcoal transition-all p-4 rounded-xs flex items-center gap-4"
            >
              {/* Product Thumbnail */}
              {imageUrl && (
                <Link
                  href={`/products/${product.handle}`}
                  className="relative w-20 h-24 shrink-0 overflow-hidden bg-neutral-900 rounded-xs"
                >
                  <img
                    src={imageUrl}
                    alt={product.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {product.badge && (
                    <span className="absolute top-1 left-1 px-1 py-0.5 text-[8px] font-mono uppercase tracking-wider bg-black/80 text-white rounded-xs">
                      {product.badge}
                    </span>
                  )}
                </Link>
              )}

              {/* Product Details */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-snoov-muted block mb-1">
                    {product.category}
                  </span>
                  <Link
                    href={`/products/${product.handle}`}
                    className="block text-sm font-serif font-medium text-snoov-charcoal group-hover:text-[#580D1A] transition-colors truncate"
                  >
                    {product.title}
                  </Link>
                  <p className="text-[11px] text-snoov-muted font-sans line-clamp-1 mt-0.5">
                    {product.subtitle || product.description}
                  </p>
                </div>

                <div className="pt-2 mt-2 flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-snoov-charcoal">
                    {formatPrice(product.price.amount, product.price.currencyCode)}
                  </span>
                  <Link
                    href={`/products/${product.handle}`}
                    className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-[#580D1A] hover:underline"
                  >
                    <span>View Piece</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

