import { Money } from './types';

/**
 * Commerce utilities for formatting prices and handling currency.
 * Default currency is set to Indian Rupee (INR / ₹).
 */

const DEFAULT_COMPARE_AT_MARKUP = 0.3;

/**
 * Returns the explicit compare-at price when higher than the active price,
 * otherwise calculates a 30% markup for strikethrough price anchoring.
 */
export function getCompareAtPrice(
  price: Money,
  compareAtPrice?: Money,
  markupPercent: number = DEFAULT_COMPARE_AT_MARKUP
): Money {
  if (compareAtPrice && compareAtPrice.amount > price.amount) {
    return compareAtPrice;
  }

  return {
    amount: Math.round(price.amount * (1 + markupPercent)),
    currencyCode: price.currencyCode,
  };
}

export function formatPrice(amount: number | string | undefined | null, currencyCode: string = 'INR'): string {
  const numericAmount = typeof amount === 'string' ? parseFloat(amount) : (amount ?? 0);
  const safeAmount = isNaN(numericAmount) ? 0 : numericAmount;
  const code = (currencyCode || 'INR').toUpperCase();

  if (code === 'INR') {
    const formatted = new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: safeAmount % 1 === 0 ? 0 : 2,
    }).format(safeAmount);
    return `₹${formatted}`;
  }

  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: safeAmount % 1 === 0 ? 0 : 2,
    }).format(safeAmount);
  } catch {
    return `${code} ${safeAmount.toFixed(2)}`;
  }
}
