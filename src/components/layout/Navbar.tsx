'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X, ChevronRight, ChevronDown } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const SUBPAGE_TICKER_ITEMS = [
  'COMPLIMENTARY EXPRESS DELIVERY ON ALL ORDERS',
  'USE CODE KOLOSSAL10 FOR 10% OFF ON YOUR ORDER',
  'KOLOSSAL COLLECTION LIVE',
  'LIMITED NUMBERED SMALL-BATCH RUNS',
];

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const { cart } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<'shop' | 'collections' | 'care' | null>(null);

  // Scroll detection - header hides on scroll and reappears when reaching the top
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 15);
      setIsAtTop(currentScrollY <= 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHeaderVisible = isAtTop || mobileMenuOpen;

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Handle escape key and body scroll lock
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Top Fixed Header Wrapper with slide out on scroll */}
      <div
        className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ease-in-out ${
          isHeaderVisible ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        {/* Top Announcement Bar (Subpages only; rotating marquee matching homepage) */}
        {!isHome && (
          <div className="w-full h-7 sm:h-9 bg-[#580D1A] text-[#FAF9F7] flex items-center overflow-hidden shadow-sm select-none relative">
            <div className="animate-marquee flex items-center whitespace-nowrap">
              {[...SUBPAGE_TICKER_ITEMS, ...SUBPAGE_TICKER_ITEMS].map((text, idx) => (
                <div key={idx} className="flex items-center space-x-6 sm:space-x-8 px-3 sm:px-4">
                  <span className="text-[9px] sm:text-[10px] md:text-[11px] font-mono tracking-[0.18em] sm:tracking-[0.25em] uppercase font-medium">
                    {text}
                  </span>
                  <span className="text-[#FAF9F7]/40 text-xs font-bold select-none">&bull;</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Navigation Header */}
        <header
          className={`w-full transition-all duration-300 ${
            isScrolled
              ? 'bg-[#FAF9F7]/95 backdrop-blur-md border-b border-neutral-200/80 shadow-xs py-1.5 sm:py-2.5'
              : 'bg-[#FAF9F7]/85 backdrop-blur-sm border-b border-neutral-200/40 py-2 sm:py-3.5'
          }`}
        >
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between h-11 sm:h-16">
          {/* =========================================================================
              LEFT COLUMN: Mobile Menu Trigger + Desktop Left Navigation
             ========================================================================= */}
          <div className="flex-1 flex items-center justify-start">
            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 -ml-2 text-neutral-900 hover:text-[#580D1A] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#580D1A]"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Desktop Left Nav Links */}
            <nav className="hidden lg:flex items-center space-x-7 xl:space-x-9">
              <Link
                href="/collections"
                className={`text-[11px] uppercase tracking-[0.22em] font-medium transition-colors duration-200 relative py-1 ${
                  isActive('/collections')
                    ? 'text-[#580D1A] font-semibold'
                    : 'text-neutral-600 hover:text-[#580D1A]'
                }`}
              >
                Collections
                {isActive('/collections') && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#580D1A]" />
                )}
              </Link>
              <Link
                href="/lookbook"
                className={`text-[11px] uppercase tracking-[0.22em] font-medium transition-colors duration-200 relative py-1 ${
                  isActive('/lookbook')
                    ? 'text-[#580D1A] font-semibold'
                    : 'text-neutral-600 hover:text-[#580D1A]'
                }`}
              >
                Lookbook
                {isActive('/lookbook') && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#580D1A]" />
                )}
              </Link>
              <Link
                href="/coming-soon"
                className="inline-flex items-center space-x-1.5 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#580D1A] hover:text-[#3a0811] transition-colors group py-1"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#580D1A] animate-pulse group-hover:scale-125 transition-transform" />
                <span>Coming Soon</span>
              </Link>
            </nav>
          </div>

          {/* =========================================================================
              CENTER COLUMN: Brand Monogram & Sub-Title (Absolute Perfection Centering)
             ========================================================================= */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center pointer-events-auto select-none">
            <Link
              href="/"
              className="group flex flex-col items-center py-1 focus:outline-none"
              title="BEYOND HUMANS"
            >
              <span className="text-base sm:text-xl md:text-[22px] font-black uppercase tracking-[0.16em] sm:tracking-[0.20em] text-neutral-950 transition-all duration-300 group-hover:text-[#580D1A] group-hover:tracking-[0.24em] pl-[0.16em] sm:pl-[0.20em] inline-flex items-baseline whitespace-nowrap">
                BEYOND HUMANS
              </span>
            </Link>
          </div>

          {/* =========================================================================
              RIGHT COLUMN: Desktop Right Navigation + Actions (Currency & Cart)
             ========================================================================= */}
          <div className="flex-1 flex items-center justify-end space-x-6 sm:space-x-8">
            {/* Desktop Right Nav Links */}
            <nav className="hidden lg:flex items-center space-x-7 xl:space-x-9">
              <Link
                href="/blog"
                className={`text-[11px] uppercase tracking-[0.22em] font-medium transition-colors duration-200 relative py-1 ${
                  isActive('/blog')
                    ? 'text-[#580D1A] font-semibold'
                    : 'text-neutral-600 hover:text-[#580D1A]'
                }`}
              >
                Blogs
                {isActive('/blog') && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#580D1A]" />
                )}
              </Link>
              <Link
                href="/about"
                className={`text-[11px] uppercase tracking-[0.22em] font-medium transition-colors duration-200 relative py-1 ${
                  isActive('/about')
                    ? 'text-[#580D1A] font-semibold'
                    : 'text-neutral-600 hover:text-[#580D1A]'
                }`}
              >
                About
                {isActive('/about') && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#580D1A]" />
                )}
              </Link>
              <Link
                href="/contact"
                className={`text-[11px] uppercase tracking-[0.22em] font-medium transition-colors duration-200 relative py-1 ${
                  isActive('/contact')
                    ? 'text-[#580D1A] font-semibold'
                    : 'text-neutral-600 hover:text-[#580D1A]'
                }`}
              >
                Contact
                {isActive('/contact') && (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#580D1A]" />
                )}
              </Link>
            </nav>

            {/* Actions: Cart Trigger */}
            <div className="flex items-center space-x-4 sm:space-x-5">
              {/* Shopping Bag Link (Full /cart page) */}
              <Link
                href="/cart"
                onClick={() => setMobileMenuOpen(false)}
                className="relative p-2 -mr-2 text-neutral-900 hover:text-[#580D1A] transition-colors group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#580D1A]"
                aria-label={`View shopping bag with ${cart.itemCount} items`}
              >
                <ShoppingBag className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                {cart.itemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#580D1A] text-white text-[9px] font-bold font-mono flex items-center justify-center shadow-md animate-in zoom-in-75 duration-200">
                    {cart.itemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>
      </header>
      </div>

      {/* =========================================================================
          MOBILE DRAWER MENU (Clean Editorial Slide-In Overlay)
         ========================================================================= */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#FAF9F7] flex flex-col justify-between px-6 sm:px-8 lg:hidden pt-26 pb-8 overflow-y-auto overscroll-contain animate-in fade-in duration-200">
          <nav aria-label="Mobile Navigation" className="divide-y divide-neutral-200/80 border-y border-neutral-200/80">
            {/* Shop Dropdown */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenMobileGroup(openMobileGroup === 'shop' ? null : 'shop')
                }
                className={`w-full py-4 flex items-center justify-between text-sm uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer ${
                  pathname.startsWith('/collections')
                    ? 'text-[#580D1A]'
                    : 'text-neutral-900 hover:text-[#580D1A]'
                }`}
              >
                <span>Shop</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                    openMobileGroup === 'shop' ? 'rotate-180 text-[#580D1A]' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  openMobileGroup === 'shop'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-4 pl-3 flex flex-col space-y-2.5 text-xs font-mono uppercase tracking-[0.16em] text-neutral-600">
                    {[
                      { label: 'All', href: '/collections' },
                      { label: 'Tees', href: '/collections/tees' },
                      { label: 'Shirts', href: '/collections/shirts' },
                      { label: 'Hoodies', href: '/collections/hoodies' },
                      { label: 'Sweatshirts', href: '/collections/sweatshirts' },
                    ].map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`py-1 transition-colors ${
                          isActive(sub.href)
                            ? 'text-[#580D1A] font-semibold'
                            : 'hover:text-[#580D1A]'
                        }`}
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Collections Dropdown (Dedicated section for seasonal collections) */}
            <div>
              <button
                type="button"
                onClick={() =>
                  setOpenMobileGroup(openMobileGroup === 'collections' ? null : 'collections')
                }
                className="w-full py-4 flex items-center justify-between text-sm uppercase tracking-[0.18em] font-semibold text-neutral-900 hover:text-[#580D1A] transition-colors cursor-pointer"
              >
                <span>Collections</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform duration-300 ${
                    openMobileGroup === 'collections' ? 'rotate-180 text-[#580D1A]' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  openMobileGroup === 'collections'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-4 pl-3 flex flex-col space-y-2.5 text-xs font-mono uppercase tracking-[0.16em] text-neutral-600">
                    <Link
                      href="/collections"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-1 hover:text-[#580D1A] transition-colors"
                    >
                      Kolossal
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Editorial Links */}
            {[
              { label: 'Lookbook', href: '/lookbook' },
              { label: 'Blogs', href: '/blog' },
              { label: 'About', href: '/about' },
              { label: 'Contact', href: '/contact' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-4 flex items-center justify-between text-sm uppercase tracking-[0.18em] font-semibold transition-colors ${
                  isActive(item.href) ? 'text-[#580D1A]' : 'text-neutral-900 hover:text-[#580D1A]'
                }`}
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-neutral-400" />
              </Link>
            ))}

            {/* Client Care Dropdown */}
            <div>
              <button
                type="button"
                onClick={() => setOpenMobileGroup(openMobileGroup === 'care' ? null : 'care')}
                className="w-full py-4 flex items-center justify-between text-sm uppercase tracking-[0.18em] font-semibold text-neutral-900 hover:text-[#580D1A] transition-colors cursor-pointer"
              >
                <span>Client Care</span>
                <ChevronDown
                  className={`w-4 h-4 text-neutral-400 transition-transform duration-200 ${
                    openMobileGroup === 'care' ? 'rotate-180 text-[#580D1A]' : ''
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  openMobileGroup === 'care'
                    ? 'grid-rows-[1fr] opacity-100'
                    : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-4 pl-3 flex flex-col space-y-2.5 text-xs font-mono uppercase tracking-[0.16em] text-neutral-600">
                    {[
                      { label: 'Track Order', href: '/track-order' },
                      { label: 'Size Guide', href: '/size-guide' },
                      { label: 'Shipping & Delivery', href: '/shipping' },
                      { label: 'Returns & Exchange', href: '/returns' },
                      { label: 'Garment Care', href: '/garment-care' },
                      { label: 'Creator Circle', href: '/creators' },
                      { label: 'FAQ', href: '/faq' },
                    ].map((util) => (
                      <Link
                        key={util.href}
                        href={util.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`py-1 transition-colors ${
                          isActive(util.href)
                            ? 'text-[#580D1A] font-semibold'
                            : 'hover:text-[#580D1A]'
                        }`}
                      >
                        {util.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </nav>

          {/* Bottom Mobile Footer */}
          <div className="pt-6 mt-8 border-t border-neutral-200/80 flex items-center justify-end text-[10px] font-mono tracking-wider uppercase text-neutral-400">
            <span>&copy; {new Date().getFullYear()} BEYOND HUMANS</span>
          </div>
        </div>
      )}

    </>
  );
}

