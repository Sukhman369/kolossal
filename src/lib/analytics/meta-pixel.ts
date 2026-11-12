/**
 * Beyond Humans — Meta Pixel (Facebook Pixel) Integration
 * Standard events: PageView, ViewContent, AddToCart, InitiateCheckout, Purchase
 */

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '1818491392602501';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export const pageview = () => {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('track', 'PageView');
  }
};

export const trackEvent = (name: string, options: Record<string, unknown> = {}) => {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('track', name, options);
  }
};

export const trackCustomEvent = (name: string, options: Record<string, unknown> = {}) => {
  if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
    window.fbq('trackCustom', name, options);
  }
};

export const trackAddToCart = ({
  id,
  title,
  price,
  currency = 'INR',
}: {
  id: string;
  title: string;
  price: number;
  currency?: string;
}) => {
  trackEvent('AddToCart', {
    content_ids: [id],
    content_name: title,
    content_type: 'product',
    value: price,
    currency,
  });
};

export const trackInitiateCheckout = ({
  numItems,
  value,
  currency = 'INR',
}: {
  numItems: number;
  value: number;
  currency?: string;
}) => {
  trackEvent('InitiateCheckout', {
    num_items: numItems,
    value,
    currency,
  });
};

export const trackPurchase = ({
  orderId,
  value,
  currency = 'INR',
  numItems,
}: {
  orderId: string;
  value: number;
  currency?: string;
  numItems?: number;
}) => {
  trackEvent('Purchase', {
    content_type: 'product',
    value,
    currency,
    order_id: orderId,
    num_items: numItems,
  });
};

