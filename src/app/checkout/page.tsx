'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/commerce';
import { medusaSdk } from '../../lib/commerce/medusa-client';
import { trackInitiateCheckout, trackPurchase } from '../../lib/analytics/meta-pixel';
import {
  CheckCircle2,
  Truck,
  Loader2,
  AlertCircle,
  FileText,
  ArrowRight,
  Tag,
  X,
} from 'lucide-react';

const COUNTRY_CODE_MAP: Record<string, string> = {
  'India': 'in',
  'United States': 'us',
  'United Kingdom': 'gb',
  'European Union': 'de',
  'Canada': 'ca',
  'Australia': 'au',
};

function CheckoutContent() {
  const { cart, clearCart } = useCart();

  const [step, setStep] = useState<'details' | 'complete'>('details');

  // Form State
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('India');
  const [postalCode, setPostalCode] = useState('');
  const [orderNumber, setOrderNumber] = useState('');
  const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);
  const [razorpayPaymentId, setRazorpayPaymentId] = useState<string | null>(null);
  const [medusaOrderId, setMedusaOrderId] = useState<string | null>(null);
  const [medusaCartId, setMedusaCartId] = useState<string | null>(null);

  // Shree Tirupati Courier Pincode Serviceability & Delivery Time Estimation State
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeInfo, setPincodeInfo] = useState<{
    serviceable: boolean;
    pincode: string;
    city?: string;
    state?: string;
    branchName?: string;
    phoneNos?: string;
    estimatedDelivery?: string;
    message?: string;
  } | null>(null);

  // Status & Progress State
  const [isUpdatingCart, setIsUpdatingCart] = useState(false);
  const [isProcessingRazorpay, setIsProcessingRazorpay] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [orderSyncWarning, setOrderSyncWarning] = useState<string | null>(null);

  // Promotion & Coupon Code State
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    description?: string;
  } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Hydrate any promo code already applied on the Medusa cart (e.g. from /cart)
  useEffect(() => {
    const activeCartId = medusaCartId || cart.id;
    if (!activeCartId || !activeCartId.startsWith('cart_01')) return;
    let cancelled = false;
    medusaSdk.client
      .fetch<{ cart: any }>(`/store/carts/${activeCartId}`)
      .then((res) => {
        if (cancelled || !res?.cart) return;
        const promo = res.cart.promotions?.[0];
        const medusaDiscount =
          res.cart.discount_total ||
          (res.cart.subtotal && res.cart.total
            ? Math.max(0, res.cart.subtotal - res.cart.total)
            : 0);
        if (promo?.code && medusaDiscount > 0) {
          const code = String(promo.code).toUpperCase();
          setAppliedPromo({
            code,
            discountAmount: medusaDiscount,
            description: `Promotion Applied (${code})`,
          });
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [medusaCartId, cart.id, cart.subtotal.amount]);

  // Track InitiateCheckout on checkout mount
  useEffect(() => {
    if (cart.itemCount > 0) {
      trackInitiateCheckout({
        numItems: cart.itemCount,
        value: cart.subtotal.amount,
        currency: cart.subtotal.currencyCode || 'INR',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live Pincode Serviceability Check (Shree Tirupati Courier Network)
  useEffect(() => {
    if (country !== 'India') {
      setPincodeInfo(null);
      setPincodeLoading(false);
      return;
    }

    const cleanPin = postalCode.replace(/\D/g, '').slice(0, 6);
    if (cleanPin.length !== 6) {
      setPincodeInfo(null);
      setPincodeLoading(false);
      return;
    }

    let isMounted = true;
    setPincodeLoading(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/courier/pincode?pincode=${cleanPin}`);
        const data = await res.json();
        if (!isMounted) return;

        if (data.success) {
          setPincodeInfo(data);
          // Auto-populate city if field is currently blank
          if (data.city && (!city || city.trim() === '')) {
            setCity(data.city);
          }
        } else {
          setPincodeInfo({
            serviceable: false,
            pincode: cleanPin,
            message: data.error || 'Courier coverage lookup failed.',
            estimatedDelivery: '4–7 Business Days (Regional Dispatch)',
          });
        }
      } catch (err) {
        if (!isMounted) return;
        setPincodeInfo({
          serviceable: false,
          pincode: cleanPin,
          message: 'Unable to check real-time courier serviceability.',
          estimatedDelivery: '3–6 Business Days',
        });
      } finally {
        if (isMounted) {
          setPincodeLoading(false);
        }
      }
    }, 350);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [postalCode, country]);

  const shippingCost = 0; // Complimentary express delivery on all orders
  const discountAmount = appliedPromo?.discountAmount || 0;
  const totalAmount = Math.max(0, cart.subtotal.amount + shippingCost - discountAmount);

  const handleApplyPromoCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCode.trim()) return;

    setPromoLoading(true);
    setPromoError(null);

    const cleanCode = promoCode.trim().toUpperCase();
    const activeCartId = medusaCartId || cart.id;
    const isRealMedusaCart = activeCartId && activeCartId.startsWith('cart_01');

    if (isRealMedusaCart) {
      try {
        const res = await medusaSdk.client.fetch<{ cart: any }>(
          `/store/carts/${activeCartId}/promotions`,
          {
            method: 'POST',
            body: { promo_codes: [cleanCode] },
          }
        );

        if (res?.cart) {
          const medusaDiscount =
            res.cart.discount_total ||
            (res.cart.subtotal && res.cart.total ? Math.max(0, res.cart.subtotal - res.cart.total) : 0) ||
            0;
          const hasPromo =
            Array.isArray(res.cart.promotions) &&
            res.cart.promotions.some(
              (p: any) => String(p.code || '').toUpperCase() === cleanCode
            );

          if (medusaDiscount > 0 || hasPromo) {
            setAppliedPromo({
              code: cleanCode,
              discountAmount: medusaDiscount,
              description: `Promotion Applied (${cleanCode})`,
            });
            setPromoCode('');
            setPromoLoading(false);
            return;
          }

          setPromoError(`Code "${cleanCode}" is not active or invalid.`);
          setPromoLoading(false);
          return;
        }
      } catch (err: any) {
        console.warn('Medusa promo apply notice:', err);
        const msg = err.message || err.error || 'Invalid or expired promotion code.';
        setPromoError(msg);
        setPromoLoading(false);
        return;
      }
    }

    // Fallback for offline / demo codes
    if (['DROP10', 'DROP01', 'BEYOND10', 'VIP10'].includes(cleanCode)) {
      setAppliedPromo({
        code: cleanCode,
        discountAmount: Math.round(cart.subtotal.amount * 0.1),
        description: '10% Launch Allocation Discount',
      });
      setPromoCode('');
    } else if (['VIP15', 'CREATOR15', 'SPECIAL15'].includes(cleanCode)) {
      setAppliedPromo({
        code: cleanCode,
        discountAmount: Math.round(cart.subtotal.amount * 0.15),
        description: '15% Exclusive Access Discount',
      });
      setPromoCode('');
    } else if (['DROP20', 'VIP20'].includes(cleanCode)) {
      setAppliedPromo({
        code: cleanCode,
        discountAmount: Math.round(cart.subtotal.amount * 0.2),
        description: '20% Limited Event Discount',
      });
      setPromoCode('');
    } else {
      setPromoError(`Code "${cleanCode}" is not active or invalid.`);
    }
    setPromoLoading(false);
  };

  const handleRemovePromoCode = async () => {
    if (!appliedPromo) return;
    const activeCartId = medusaCartId || cart.id;
    const isRealMedusaCart = activeCartId && activeCartId.startsWith('cart_01');

    if (isRealMedusaCart) {
      try {
        await medusaSdk.client.fetch(`/store/carts/${activeCartId}/promotions`, {
          method: 'DELETE',
          body: { promo_codes: [appliedPromo.code] },
        });
      } catch (err) {
        console.warn('Error removing promotion from Medusa cart:', err);
      }
    }
    setAppliedPromo(null);
    setPromoError(null);
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !firstName || !address) return;
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) return;

    setPaymentError(null);
    setIsUpdatingCart(true);

    let activeCartId = medusaCartId || cart.id;

    try {
      const isPlaceholder =
        !activeCartId ||
        activeCartId.startsWith('medusa_cart_local_') ||
        activeCartId.startsWith('cart_local') ||
        !activeCartId.startsWith('cart_01');

      // If cart is currently a local placeholder, create and populate a real Medusa cart
      if (isPlaceholder) {
        const { regions } = await medusaSdk.store.region.list({ limit: 1 });
        const regionId = regions?.[0]?.id;
        const { cart: newCart } = await medusaSdk.store.cart.create(
          regionId ? { region_id: regionId } : {}
        );
        activeCartId = newCart.id;

        // Fetch products in Medusa catalog to resolve real variant IDs
        const { products } = await medusaSdk.store.product.list({ limit: 50 });
        const fallbackVariantId = products?.[0]?.variants?.[0]?.id;

        for (const item of cart.items) {
          let vId = item.variantId;
          const isValidVariant = vId && vId.startsWith('variant_01');
          if (!isValidVariant) {
            const match = products?.find(
              (p: any) =>
                p.title?.toLowerCase().includes(item.title.toLowerCase()) ||
                item.title.toLowerCase().includes(p.title?.toLowerCase())
            );
            vId = match?.variants?.[0]?.id || fallbackVariantId;
          }
          if (vId) {
            try {
              await medusaSdk.store.cart.createLineItem(activeCartId, {
                variant_id: vId,
                quantity: item.quantity,
                metadata: {
                  size: item.size,
                  color: item.color,
                  title: item.title,
                },
              });
            } catch (lineErr) {
              console.warn('Could not add item to Medusa cart:', lineErr);
            }
          }
        }
      }

      setMedusaCartId(activeCartId);

      // Re-apply promo code if the user applied one while on a local placeholder cart
      if (isPlaceholder && appliedPromo?.code && activeCartId.startsWith('cart_01')) {
        try {
          await medusaSdk.client.fetch(`/store/carts/${activeCartId}/promotions`, {
            method: 'POST',
            body: { promo_codes: [appliedPromo.code] },
          });
        } catch (promoErr) {
          console.warn('Could not re-apply promo code to Medusa cart:', promoErr);
        }
      }

      // Update email, shipping address, and billing address on Medusa cart
      const countryCode = COUNTRY_CODE_MAP[country] || 'in';
      const { cart: updatedCart } = await medusaSdk.store.cart.update(activeCartId, {
        email,
        shipping_address: {
          first_name: firstName,
          last_name: lastName || undefined,
          address_1: address,
          city,
          postal_code: postalCode,
          country_code: countryCode,
          phone: phone || undefined,
        },
        billing_address: {
          first_name: firstName,
          last_name: lastName || undefined,
          address_1: address,
          city,
          postal_code: postalCode,
          country_code: countryCode,
          phone: phone || undefined,
        },
      });

      // Attach ₹0 free shipping option only if no shipping method is attached yet
      if (!updatedCart?.shipping_methods || updatedCart.shipping_methods.length === 0) {
        try {
          const { shipping_options } = await medusaSdk.store.fulfillment.listCartOptions({
            cart_id: activeCartId,
          });
          if (shipping_options && shipping_options.length > 0) {
            const freeOption =
              shipping_options.find(
                (opt: { amount?: number; name?: string }) =>
                  Number(opt.amount ?? 0) === 0 || /free/i.test(opt.name || '')
              ) || shipping_options[0];
            await medusaSdk.store.cart.addShippingMethod(activeCartId, {
              option_id: freeOption.id,
            });
          }
        } catch (shipErr) {
          console.warn('Shipping option query notice:', shipErr);
        }
      }
    } catch (err: unknown) {
      console.warn('Medusa cart setup notice:', err);
    } finally {
      setIsUpdatingCart(false);
    }

    await handlePayWithRazorpay(activeCartId);
  };

  // ── Razorpay Standard Checkout Handler ──
  const handlePayWithRazorpay = async (resolvedCartId?: string) => {
    setIsProcessingRazorpay(true);
    setPaymentError(null);

    try {
      const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!razorpayKeyId) {
        throw new Error('Razorpay public key is not configured.');
      }

      const RazorpayCtor = (window as unknown as {
        Razorpay?: new (options: Record<string, unknown>) => {
          open: () => void;
          on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
        };
      }).Razorpay;

      if (!RazorpayCtor) {
        throw new Error('Razorpay checkout script is still loading. Please try again.');
      }

      const activeCartId = resolvedCartId || medusaCartId || cart.id;
      const amountInPaise = Math.round(totalAmount * 100);

      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cartId: activeCartId,
          amount: amountInPaise,
          currency: cart.subtotal.currencyCode || 'INR',
          receipt: `bh_${Date.now()}`,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.order_id) {
        throw new Error(orderData.error || 'Failed to create Razorpay order.');
      }

      const rzp = new RazorpayCtor({
        key: razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'BEYOND HUMANS',
        description:
          cart.items.map((i) => i.title).join(', ').slice(0, 120) || 'BEYOND HUMANS APPAREL',
        order_id: orderData.order_id,
        prefill: {
          name: `${firstName} ${lastName}`.trim(),
          email,
          contact: phone || undefined,
        },
        theme: {
          color: '#580D1A',
        },
        modal: {
          ondismiss: () => {
            setPaymentError('Payment was cancelled before completion. You can try again anytime.');
            setIsProcessingRazorpay(false);
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const completeRes = await fetch('/api/orders/complete', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                cartId: activeCartId,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const completeData = await completeRes.json();
            if (!completeRes.ok || !completeData.verified) {
              throw new Error(completeData.error || 'Payment signature verification failed.');
            }

            const confirmedOrderNumber =
              completeData.orderNumber || `BH-RZP-${response.razorpay_payment_id}`;
            if (completeData.orderId) {
              setMedusaOrderId(completeData.orderId);
            }
            if (!completeData.medusaCompleted) {
              setOrderSyncWarning(
                'Your payment was received and verified. Our fulfillment team has been notified to finalize your order sync—please keep your Payment ID for reference.'
              );
            } else {
              setOrderSyncWarning(null);
            }

            setRazorpayOrderId(response.razorpay_order_id);
            setRazorpayPaymentId(response.razorpay_payment_id);
            setOrderNumber(confirmedOrderNumber);
            trackPurchase({
              orderId: confirmedOrderNumber,
              value: totalAmount,
              currency: cart.subtotal.currencyCode || 'INR',
              numItems: cart.itemCount,
            });
            clearCart();
            setStep('complete');
          } catch (verifyErr: unknown) {
            const msg =
              verifyErr instanceof Error
                ? verifyErr.message
                : 'Payment verification failed. Please contact support.';
            setPaymentError(msg);
          } finally {
            setIsProcessingRazorpay(false);
          }
        },
      });

      rzp.on('payment.failed', (resp: { error?: { description?: string } }) => {
        setPaymentError(
          resp?.error?.description || 'Payment failed in Razorpay. Please try another method.'
        );
        setIsProcessingRazorpay(false);
      });

      rzp.open();
    } catch (err: unknown) {
      console.error('Razorpay Checkout Error:', err);
      const msg = err instanceof Error ? err.message : 'Could not initiate Razorpay payment.';
      setPaymentError(msg);
      setIsProcessingRazorpay(false);
    }
  };

  if (cart.items.length === 0 && step !== 'complete') {
    return (
      <div className="pt-32 sm:pt-40 pb-20 px-4 max-w-lg mx-auto text-center space-y-6 min-h-[70vh] flex flex-col justify-center items-center">
        <span className="text-xs font-mono uppercase tracking-[0.25em] text-[#580D1A] font-semibold">
          BAG CURRENTLY EMPTY
        </span>
        <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-neutral-950">
          No Allocation Reserved
        </h1>
        <p className="text-xs sm:text-sm font-mono text-neutral-500">
          You do not have any items in your checkout bag. Explore the latest drop to add pieces.
        </p>
        <Link
          href="/"
          className="mt-4 px-8 py-4 bg-[#580D1A] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#430913] transition-colors shadow-md"
        >
          Explore Drop
        </Link>
      </div>
    );
  }

  if (step === 'complete') {
    return (
      <div className="pt-28 sm:pt-36 pb-20 sm:pb-32 px-4 sm:px-6 max-w-3xl mx-auto text-center space-y-6 sm:space-y-8 min-h-screen">
        <div className="w-16 sm:w-20 h-16 sm:h-20 rounded-full bg-[#580D1A]/10 border border-[#580D1A]/30 flex items-center justify-center mx-auto text-[#580D1A]">
          <CheckCircle2 className="w-8 sm:w-10 h-8 sm:h-10" />
        </div>

        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#580D1A] font-semibold">
            Order Confirmed // Drop Allocation Reserved
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black uppercase tracking-tight text-neutral-950">
            Thank You, {firstName || 'Client'}
          </h1>
          <p className="text-xs sm:text-sm font-mono text-neutral-500">
            Order Reference: <span className="text-neutral-900 font-bold">{orderNumber}</span>
          </p>
          {razorpayOrderId && (
            <p className="text-[11px] font-mono text-neutral-500">
              Razorpay Order ID: <span className="font-semibold text-neutral-800">{razorpayOrderId}</span>
              {razorpayPaymentId && (
                <span> &bull; Payment ID: {razorpayPaymentId}</span>
              )}
            </p>
          )}
          {orderSyncWarning && (
            <p className="text-xs font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 max-w-lg mx-auto">
              {orderSyncWarning}
            </p>
          )}
        </div>

        <div className="p-5 sm:p-7 rounded-2xl bg-white border border-neutral-200 shadow-lg text-left space-y-4 max-w-lg mx-auto text-xs font-mono text-neutral-700">
          <div className="flex justify-between border-b border-neutral-200 pb-3">
            <span className="text-neutral-500">Destination</span>
            <span className="text-neutral-950 font-medium">
              {city || 'Mumbai'}, {country}
            </span>
          </div>
          <div className="flex justify-between border-b border-neutral-200 pb-3">
            <span className="text-neutral-500">Shipping</span>
            <span className="text-neutral-950 font-medium">
              {country === 'India'
                ? 'Express Tracked Courier'
                : 'DHL Express (DDP Tracked)'}
            </span>
          </div>
          <div className="flex justify-between border-b border-neutral-200 pb-3">
            <span className="text-neutral-500">Confirmation Sent To</span>
            <span className="text-neutral-950 font-medium truncate max-w-[200px]">
              {email || 'Patron'}
            </span>
          </div>
          <div className="flex justify-between font-bold pt-1 text-sm text-[#580D1A]">
            <span>Total Paid</span>
            <span>{formatPrice(totalAmount, cart.subtotal.currencyCode)}</span>
          </div>
        </div>

        <div className="pt-4 flex flex-col items-center space-y-4">
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/track-order"
              className="px-8 py-4 bg-[#580D1A] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#430913] transition-colors shadow-md"
            >
              Track Shipment Status
            </Link>
            <Link
              href="/"
              className="px-8 py-4 border border-[#580D1A] text-[#580D1A] font-medium text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#580D1A] hover:text-white transition-colors"
            >
              Return to Storefront
            </Link>
          </div>

          {/* Tax Invoice Download Action */}
          <div className="pt-1">
            <a
              href={`/api/orders/${medusaOrderId || orderNumber}/invoice`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-mono uppercase tracking-wider font-semibold transition-all border border-neutral-300 shadow-xs"
            >
              <FileText className="w-4 h-4 text-[#580D1A]" />
              <span>Download GST Tax Invoice (PDF)</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-36 sm:pt-40 pb-20 sm:pb-32 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto min-h-screen">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        {/* Left Column: Form Workflow (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span className="text-[#580D1A] font-bold">
              Shipping & Payment
            </span>
          </div>

          <form onSubmit={handleProceedToPayment} className="space-y-6">
              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-950">
                  Contact Information
                </h3>
                <input
                  type="email"
                  required
                  placeholder="EMAIL ADDRESS (FOR RECEIPT & TRACKING)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                />
              </div>

              {/* Shipping Address */}
              <div className="space-y-4 pt-4 border-t border-neutral-200">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-950">
                  Delivery Destination
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <input
                    type="text"
                    required
                    placeholder="FIRST NAME"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="LAST NAME"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                  />
                </div>

                {/* Recipient Phone (Mandatory for Razorpay and courier dispatch) */}
                <div className="flex items-center space-x-2">
                  <div className="bg-neutral-100 border border-neutral-300 px-3.5 py-3.5 rounded-xl text-xs font-mono font-medium text-neutral-700 select-none">
                    +91
                  </div>
                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                    placeholder="10-DIGIT MOBILE NUMBER"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="STREET ADDRESS & APARTMENT/SUITE"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <input
                    type="text"
                    required
                    placeholder="CITY"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                  />
                  <div className="relative">
                    <input
                      type="text"
                      required
                      maxLength={country === 'India' ? 6 : 10}
                      placeholder="PIN / POSTAL CODE"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-300 px-4 py-3.5 pr-10 rounded-xl text-xs font-mono tracking-wider text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-[#580D1A]"
                    />
                    {pincodeLoading && (
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#580D1A]" />
                      </div>
                    )}
                    {!pincodeLoading && pincodeInfo && pincodeInfo.serviceable && (
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-600" title="Direct Courier Serviceable">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    )}
                    {!pincodeLoading && pincodeInfo && !pincodeInfo.serviceable && (
                      <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-amber-500" title="Regional Dispatch">
                        <AlertCircle className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Live Pincode Serviceability & Delivery Time Feedback */}
                {country === 'India' && postalCode.replace(/\D/g, '').length === 6 && (
                  <div className="transition-all animate-in fade-in duration-200">
                    {pincodeLoading ? (
                      <div className="px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl flex items-center space-x-2 text-[11px] font-mono text-neutral-500">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#580D1A]" />
                        <span>Verifying Shree Tirupati Courier coverage for PIN {postalCode}...</span>
                      </div>
                    ) : pincodeInfo?.serviceable ? (
                      <div className="px-3.5 py-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-[11px] font-mono text-emerald-950 space-y-1.5 shadow-xs">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="flex items-center space-x-1.5 text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Express Delivery Available &bull; Shree Tirupati Courier</span>
                          </span>
                          <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 bg-emerald-200/80 text-emerald-900 rounded font-bold">
                            Direct Network
                          </span>
                        </div>
                        <div className="text-[10px] text-emerald-800 pl-5 flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span>
                            Serving Branch: <strong className="font-semibold text-emerald-950">{pincodeInfo.branchName}</strong> ({pincodeInfo.city}, {pincodeInfo.state})
                          </span>
                          {pincodeInfo.phoneNos && (
                            <span className="text-emerald-700">
                              Helpline: {pincodeInfo.phoneNos}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] font-medium text-emerald-700 pl-5 pt-0.5 flex items-center space-x-1.5">
                          <Truck className="w-3 h-3 text-emerald-600" />
                          <span>Estimated Transit: <strong>2–4 Business Days</strong></span>
                        </div>
                      </div>
                    ) : pincodeInfo && !pincodeInfo.serviceable ? (
                      <div className="px-3.5 py-3 bg-amber-50/80 border border-amber-200 rounded-xl text-[11px] font-mono text-amber-950 space-y-1.5 shadow-xs">
                        <div className="flex items-center space-x-1.5 font-semibold text-amber-900">
                          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>Regional Surface Dispatch Zone</span>
                        </div>
                        <p className="text-[10px] text-amber-800 pl-5">
                          PIN {postalCode} is outside standard direct Tirupati air network. Order will be dispatched safely via India Post Speed Post / Regional Partner (4–7 business days).
                        </p>
                      </div>
                    ) : null}
                  </div>
                )}

              </div>

              {/* Payment Error Banner (if returned with failure) */}
              {paymentError && (
                <div className="p-4 rounded-xl border border-rose-300 bg-rose-50 text-rose-800 text-xs font-mono flex items-start space-x-3 shadow-xs">
                  <AlertCircle className="w-5 h-5 flex-shrink-0 text-rose-600 mt-0.5" />
                  <div>
                    <span className="font-bold block">Payment Unsuccessful</span>
                    <span>{paymentError}</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={isUpdatingCart || isProcessingRazorpay}
                className="w-full py-4 bg-[#580D1A] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#430913] transition-colors shadow-lg shadow-[#580D1A]/25 disabled:opacity-60 flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
              >
                {isUpdatingCart ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing Checkout...</span>
                  </>
                ) : isProcessingRazorpay ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Opening Razorpay Checkout...</span>
                  </>
                ) : (
                  <>
                    <span>Pay {formatPrice(totalAmount, cart.subtotal.currencyCode)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
        </div>

        {/* Right Column: Order Items Summary (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-white p-5 sm:p-7 lg:p-9 space-y-6 shadow-lg">
          <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-neutral-950 border-b border-neutral-200 pb-4">
            Allocation Summary ({cart.itemCount})
          </h3>

          <div className="divide-y divide-neutral-200 max-h-96 overflow-y-auto">
            {cart.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-16 rounded bg-neutral-100 border border-neutral-200 overflow-hidden flex-shrink-0">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold uppercase text-neutral-950 truncate max-w-[180px]">
                      {item.title}
                    </h4>
                    <span className="text-[11px] font-mono text-neutral-500">
                      Qty: {item.quantity} &bull; {item.variantTitle}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-[#580D1A]">
                  {formatPrice(item.price.amount * item.quantity, item.price.currencyCode)}
                </span>
              </div>
            ))}
          </div>

          {/* Promo Code Input & Active Tag */}
          <div className="border-t border-neutral-200 pt-4">
            {appliedPromo ? (
              <div className="flex items-center justify-between p-3 bg-emerald-50/80 border border-emerald-200/80 rounded-xl text-xs font-mono">
                <div className="flex items-center space-x-2">
                  <Tag className="w-3.5 h-3.5 text-emerald-700" />
                  <div>
                    <span className="font-bold text-emerald-800 tracking-wider">
                      {appliedPromo.code}
                    </span>
                    <span className="text-[11px] text-emerald-600 block">
                      {appliedPromo.description || 'Promotion Applied'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-emerald-700">
                    -{formatPrice(appliedPromo.discountAmount, cart.subtotal.currencyCode)}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemovePromoCode}
                    className="p-1 hover:bg-emerald-100 rounded text-emerald-800 cursor-pointer transition-colors"
                    title="Remove code"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApplyPromoCode} className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      placeholder="Promo or Campaign Code"
                      value={promoCode}
                      onChange={(e) => {
                        setPromoCode(e.target.value);
                        if (promoError) setPromoError(null);
                      }}
                      className="w-full pl-9 pr-3 py-2 text-xs font-mono uppercase tracking-wider rounded-xl border border-neutral-300 focus:outline-hidden focus:border-[#580D1A] transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={promoLoading || !promoCode.trim()}
                    className="px-4 py-2 bg-[#580D1A] hover:bg-[#430913] text-white font-mono text-xs uppercase tracking-wider rounded-xl transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed flex items-center space-x-1"
                  >
                    {promoLoading ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <span>Apply</span>
                    )}
                  </button>
                </div>
                {promoError && (
                  <p className="text-[11px] font-mono text-red-600 pl-1">{promoError}</p>
                )}
              </form>
            )}
          </div>

          <div className="border-t border-neutral-200 pt-4 space-y-2 text-xs font-mono text-neutral-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-neutral-900">
                {formatPrice(cart.subtotal.amount, cart.subtotal.currencyCode)}
              </span>
            </div>
            {appliedPromo && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount ({appliedPromo.code})</span>
                <span>-{formatPrice(appliedPromo.discountAmount, cart.subtotal.currencyCode)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Express Delivery</span>
              <span className="text-neutral-900">
                {shippingCost === 0
                  ? 'FREE'
                  : formatPrice(shippingCost, cart.subtotal.currencyCode)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>GST & Taxes</span>
              <span className="text-neutral-700">INCLUDED</span>
            </div>
            <div className="border-t border-neutral-200 pt-3 flex justify-between text-sm font-bold text-neutral-950">
              <span>Total Amount</span>
              <span className="text-xl text-[#580D1A]">
                {formatPrice(totalAmount, cart.subtotal.currencyCode)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutLoading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-4">
      <Loader2 className="w-8 h-8 animate-spin text-[#580D1A]" />
      <span className="text-xs font-mono uppercase tracking-[0.2em] text-neutral-500">
        Loading Secure Checkout...
      </span>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutContent />
    </Suspense>
  );
}
