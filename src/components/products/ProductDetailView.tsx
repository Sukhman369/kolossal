'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product, formatPrice } from '../../lib/commerce';
import { useCart } from '../../context/CartContext';
import ProductCard from './ProductCard';
import PincodeDeliveryChecker from './PincodeDeliveryChecker';
import {
  ChevronRight,
  Plus,
  Minus,
  Check,
  Truck,
  Ruler,
} from 'lucide-react';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailView({
  product,
  relatedProducts,
}: ProductDetailViewProps) {
  const { addItem, isAdding } = useCart();
  const orderedSizes = React.useMemo(() => {
    const order = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', 'OS'];
    return [...(product.sizes || [])].sort((a, b) => {
      const idxA = order.indexOf(a.toUpperCase());
      const idxB = order.indexOf(b.toUpperCase());
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [product.sizes]);
  const [selectedSize, setSelectedSize] = useState<string>(orderedSizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors?.[0] || 'Core');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [mobileScrollProgress, setMobileScrollProgress] = useState(0);
  const isPreOrder = product.badge?.toUpperCase() === 'PRE-ORDER';

  // Product info tab state
  const [activeTab, setActiveTab] = useState<'details' | 'washcare' | 'shipping'>('details');

  const combinedSpecText = `${product.subtitle || ''} ${product.description || ''}`;
  const gsmMatch = combinedSpecText.match(/(\d+\s*GSM)/i);
  const fabricBase = combinedSpecText.toLowerCase().includes('fleece')
    ? `100% Cotton Fleece${gsmMatch ? ` | ${gsmMatch[1].toUpperCase()}` : ''}`
    : combinedSpecText.toLowerCase().includes('linen')
    ? '100% Pure Linen'
    : combinedSpecText.toLowerCase().includes('cotton')
    ? `100% Pure Cotton${gsmMatch ? ` | ${gsmMatch[1].toUpperCase()}` : ''}`
    : product.subtitle || 'Premium Textile';

  const printMethods: string[] = [];
  if (/embroidery/i.test(combinedSpecText)) printMethods.push('Embroidery');
  if (/patchwork/i.test(combinedSpecText)) printMethods.push('Patchwork');
  if (/dtg/i.test(combinedSpecText)) printMethods.push('DTG Print');
  if (/dtf/i.test(combinedSpecText)) printMethods.push('DTF Print');
  if (/screen\s*print/i.test(combinedSpecText)) printMethods.push('Screen Print');
  const printingLabel = printMethods.length > 0 ? printMethods.join(' + ') : 'Atelier Finish';

  const handleAddToBag = async () => {
    const hasColors = Boolean(product.colors && product.colors.length > 0);
    const hasSizes = Boolean(product.sizes && product.sizes.length > 0);

    const selectedVariant =
      product.variants.find((v) => {
        const opts = v.selectedOptions || [];
        if (opts.length > 0) {
          const colorMatch =
            !hasColors ||
            opts.some(
              (o) =>
                o.name.toLowerCase() === 'color' &&
                o.value.toLowerCase() === selectedColor.toLowerCase()
            );
          const sizeMatch =
            !hasSizes ||
            opts.some(
              (o) =>
                o.name.toLowerCase() === 'size' &&
                o.value.toLowerCase() === selectedSize.toLowerCase()
            );
          if (colorMatch && sizeMatch) return true;
        }

        // Fallback: match variant title (e.g. "White / L")
        const titleLower = (v.title || '').toLowerCase();
        const titleColorMatch = !hasColors || titleLower.includes(selectedColor.toLowerCase());
        const titleSizeMatch =
          !hasSizes ||
          titleLower.split('/').some((part) => part.trim() === selectedSize.toLowerCase());
        return titleColorMatch && titleSizeMatch;
      }) || product.variants[0];

    await addItem({
      productId: product.id,
      variantId: selectedVariant?.id || `${product.id}_${selectedSize}`,
      title: product.title,
      variantTitle: selectedVariant?.title || `${selectedColor} / ${selectedSize}`,
      quantity,
      price: selectedVariant?.price || product.price,
      image: product.images[0]?.url,
      size: selectedSize,
      color: selectedColor,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const images = product.images.length > 0 ? product.images : [
    { url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=1200&auto=format&fit=crop', altText: product.title }
  ];

  return (
    <div className="pt-34 sm:pt-36 pb-20 sm:pb-32 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500 mb-6 sm:mb-10">
        <Link href="/" className="hover:text-[#580D1A] transition-colors">Home</Link>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        <Link href="/collections" className="hover:text-[#580D1A] transition-colors">Catalog</Link>
        <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
        <span className="text-neutral-900 font-medium truncate max-w-[200px]">{product.title}</span>
      </nav>

      {/* Main PDP Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        {/* Left Column: Vertical Editorial Image Stack on Desktop, Swipeable Carousel on Mobile (7 cols) */}
        <div className="lg:col-span-7">
          {/* Mobile / Tablet: Horizontal Snap Carousel */}
          <div
            className="flex lg:hidden overflow-x-auto snap-x snap-mandatory gap-3 pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            style={{ touchAction: 'pan-x pan-y' }}
            onScroll={(e) => {
              const el = e.currentTarget;
              const maxScroll = el.scrollWidth - el.clientWidth;
              if (maxScroll > 0) {
                setMobileScrollProgress(el.scrollLeft / maxScroll);
              }
            }}
          >
            {images.map((img, idx) => (
              <div
                key={idx}
                className="relative w-full flex-shrink-0 snap-center aspect-[4/5] rounded-2xl overflow-hidden bg-white"
              >
                {idx === 0 && product.badge && (
                  <div className="absolute top-4 left-4 z-10 px-3.5 py-1 rounded-full bg-[#580D1A] text-white text-[10px] font-mono uppercase tracking-[0.2em] shadow-md font-semibold">
                    {product.badge}
                  </div>
                )}
                <img
                  src={img.url}
                  alt={img.altText || `${product.title} view ${idx + 1}`}
                  className="w-full h-full object-contain object-center"
                />
              </div>
            ))}
          </div>
          {images.length > 1 && (
            <div className="lg:hidden mt-2.5 h-[2px] w-full bg-neutral-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#580D1A] rounded-full transition-all duration-150"
                style={{
                  width: `${100 / images.length}%`,
                  transform: `translateX(${mobileScrollProgress * (images.length - 1) * 100}%)`,
                }}
              />
            </div>
          )}

          {/* Desktop: Vertical Scrollable Image Stack (Full uncropped natural framing) */}
          <div className="hidden lg:flex lg:flex-col lg:gap-6">
            {images.map((img, idx) => (
              <div
                key={idx}
                className="relative w-full rounded-2xl overflow-hidden bg-white"
              >
                {idx === 0 && product.badge && (
                  <div className="absolute top-4 left-4 z-10 px-3.5 py-1 rounded-full bg-[#580D1A] text-white text-[10px] font-mono uppercase tracking-[0.2em] shadow-md font-semibold">
                    {product.badge}
                  </div>
                )}
                <img
                  src={img.url}
                  alt={img.altText || `${product.title} view ${idx + 1}`}
                  className="w-full h-auto block"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Sticky Product Purchase Panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6 sm:space-y-8 lg:sticky lg:top-32">
          {/* Title & Price */}
          <div className="space-y-3 border-b border-neutral-200/80 pb-6">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-tight text-neutral-950 leading-tight">
              {product.title}
            </h1>
            {product.subtitle && (
              <p className="text-xs font-mono text-neutral-500 tracking-wide">
                {product.subtitle}
              </p>
            )}
            <div className="flex items-baseline space-x-3 pt-2">
              <span className="text-2xl font-mono font-bold text-[#580D1A]">
                {formatPrice(product.price.amount, product.price.currencyCode)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm font-mono line-through text-neutral-400">
                  {formatPrice(product.compareAtPrice.amount, product.compareAtPrice.currencyCode || product.price.currencyCode)}
                </span>
              )}
            </div>
          </div>

          {/* Color Selection */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-mono uppercase tracking-wider text-neutral-600">
                <span>Color</span>
                <span className="text-[#580D1A] font-semibold">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-xl text-xs font-mono tracking-wider uppercase border transition-all duration-200 ${
                      selectedColor === color
                        ? 'border-[#580D1A] bg-[#580D1A] text-white font-semibold shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#580D1A]/50'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size Selection */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-mono uppercase tracking-wider text-neutral-600">
                <span>Select Size</span>
                <Link
                  href="/size-guide"
                  className="flex items-center space-x-1 text-[11px] text-[#580D1A] hover:underline underline-offset-4 font-medium transition-colors"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Matrix</span>
                </Link>
              </div>
              <div className={`grid gap-2 sm:gap-2.5 ${orderedSizes.length >= 5 ? 'grid-cols-5' : 'grid-cols-4'}`}>
                {orderedSizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-2.5 sm:py-3 rounded-xl text-xs font-mono uppercase tracking-wider border transition-all duration-200 cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#580D1A] bg-[#580D1A] text-white font-bold shadow-md shadow-[#580D1A]/20'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-[#580D1A]/50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Add to Bag */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* Quantity Selector */}
              <div className="inline-flex h-11 shrink-0 items-center border border-neutral-300 rounded-full bg-white px-2 shadow-xs">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  aria-label="Decrease quantity"
                  className="w-7 h-7 flex items-center justify-center rounded-full text-neutral-500 hover:text-[#580D1A] hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-7 text-center text-xs font-mono font-semibold text-neutral-900 select-none">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  aria-label="Increase quantity"
                  className="w-7 h-7 flex items-center justify-center rounded-full text-neutral-500 hover:text-[#580D1A] hover:bg-neutral-100 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Primary Add Button */}
              <button
                onClick={handleAddToBag}
                disabled={isAdding}
                className="flex-1 h-11 px-4 sm:px-6 bg-[#580D1A] text-white font-semibold text-[11px] sm:text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] rounded-full transition-all duration-300 hover:bg-[#430913] hover:shadow-lg hover:shadow-[#580D1A]/25 active:scale-98 flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>{isPreOrder ? 'Pre-Order Added' : 'Added to Bag'}</span>
                  </>
                ) : (
                  <>
                    <span>
                      {isPreOrder ? 'Pre-Order' : 'Add to Bag'} &bull;{' '}
                      {formatPrice(product.price.amount * quantity, product.price.currencyCode)}
                    </span>
                  </>
                )}
              </button>
            </div>

            {isPreOrder && (
              <p className="text-[11px] font-mono text-[#580D1A] bg-[#580D1A]/5 border border-[#580D1A]/20 rounded-xl px-3.5 py-2">
                Pre-Order Allocation &bull; Made to order in small batches at our Chandigarh atelier.
              </p>
            )}

            {/* Micro Guarantees */}
            <div className="flex items-center space-x-2 pt-2 text-[11px] font-mono text-neutral-600">
              <Truck className="w-3.5 h-3.5 text-[#580D1A]" />
              <span>Complimentary Delivery</span>
            </div>

            {/* Real-Time Tirupati Courier Delivery Pincode Checker */}
            <div className="pt-2">
              <PincodeDeliveryChecker />
            </div>
          </div>

          {/* Product Information Tabs (Details & Description | Washcare | Shipping) */}
          <div className="rounded-2xl border border-neutral-200/90 bg-white overflow-hidden shadow-xs">
            {/* Tab Bar */}
            <div className="grid grid-cols-3 border-b border-neutral-200 bg-neutral-50/70">
              {(
                [
                  { id: 'details', label: 'Description' },
                  { id: 'washcare', label: 'Washcare' },
                  { id: 'shipping', label: 'Shipping' },
                ] as const
              ).map((tab) => {
                const isActiveTab = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-3.5 px-2 text-xs sm:text-[13px] font-medium transition-colors relative cursor-pointer ${
                      isActiveTab
                        ? 'text-neutral-950 font-semibold'
                        : 'text-neutral-500 hover:text-neutral-800'
                    }`}
                  >
                    {tab.label}
                    {isActiveTab && (
                      <span className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#580D1A]" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab Content */}
            <div className="p-5 sm:p-6">
              {activeTab === 'details' && (
                <div className="space-y-6 text-sm text-neutral-700">
                  {/* Spec Grid: Fabrics & Printing */}
                  <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-neutral-950">Fabrics</h4>
                      <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                        {fabricBase}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-neutral-950">Printing</h4>
                      <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                        {printingLabel}
                      </p>
                    </div>
                  </div>

                  {/* Product Details */}
                  <div className="space-y-2 border-t border-neutral-100 pt-5">
                    <h4 className="text-xs font-bold text-neutral-950">Product Details</h4>
                    <div className="space-y-2.5 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {product.description ? (
                        product.description
                          .split(/\n\n+/)
                          .filter(Boolean)
                          .map((para, i) => <p key={i}>{para}</p>)
                      ) : (
                        <p>Small-batch garment crafted in our Chandigarh workshop.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'washcare' && (
                <div className="space-y-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  <h4 className="text-xs font-bold text-neutral-950">Garment Care Instructions</h4>
                  <ul className="space-y-2 list-disc pl-4">
                    <li>Machine wash cold (30°C) inside out on a gentle cycle.</li>
                    <li>Use mild liquid detergent; do not bleach or dry clean.</li>
                    <li>Dry flat in shade — avoid tumble drying to preserve fit and print.</li>
                    <li>Steam or iron on low heat inside out; never iron directly on prints or embroidery.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3 text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  <h4 className="text-xs font-bold text-neutral-950">Delivery &amp; Exchanges</h4>
                  <ul className="space-y-2 list-disc pl-4">
                    <li>Complimentary express delivery across India on all orders.</li>
                    <li>
                      {isPreOrder
                        ? 'Pre-Order items have a 14–20 day delivery timeline as each piece is crafted to order in small batches at our Chandigarh workshop.'
                        : 'In-stock orders dispatch within 24–48 business hours with live courier tracking.'}
                    </li>
                    <li>7-day easy size exchange on unworn garments with original tags intact.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products / "Complete the Look" */}
      {relatedProducts.length > 0 && (
        <section className="mt-32 pt-20 border-t border-neutral-200">
          <div className="flex justify-between items-end mb-12">
            <div className="space-y-2">
              <span className="text-[10px] font-mono tracking-[0.25em] text-[#580D1A] uppercase font-semibold">
                CURATED PAIRINGS
              </span>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
                COMPLETE THE SILHOUETTE
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-xs font-mono uppercase tracking-widest text-[#580D1A] hover:underline underline-offset-4 transition-colors font-medium"
            >
              View Full Catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedProducts.slice(0, 3).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
