'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../lib/commerce';
import { medusaSdk } from '../../lib/commerce/medusa-client';
import { trackInitiateCheckout, trackPurchase } from '../../lib/analytics/meta-pixel';
import {
  CheckCircle2,
  Lock,
  Truck,
  CreditCard,
  ChevronRight,
  Loader2,
  AlertCircle,
  FileText,
  Smartphone,
  ShieldCheck,
  Building2,
  ArrowRight,
  RefreshCw,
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
  const searchParams = useSearchParams();

  const [step, setStep] = useState<'details' | 'payment' | 'complete'>('details');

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
  const [payuTxnId, setPayuTxnId] = useState<string | null>(null);
  const [payuPaymentId, setPayuPaymentId] = useState<string | null>(null);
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
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'payu'>('razorpay');
  const [isUpdatingCart, setIsUpdatingCart] = useState(false);
  const [isProcessingRazorpay, setIsProcessingRazorpay] = useState(false);
  const [isRedirectingPayU, setIsRedirectingPayU] = useState(false);
  const [isSimulatingOrder, setIsSimulatingOrder] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [payuNotConfiguredNotice, setPayuNotConfiguredNotice] = useState(false);

  // Promotion & Coupon Code State
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
    description?: string;
  } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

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

  // Check URL search parameters on mount (PayU returns via callback)
  useEffect(() => {
    const status = searchParams.get('status');
    const txnid = searchParams.get('txnid');
    const mihpayid = searchParams.get('mihpayid');
    const err = searchParams.get('error');

    if (status === 'success' && txnid) {
      const generatedOrderNumber = mihpayid ? `BH-PAYU-${mihpayid}` : txnid;
      setPayuTxnId(txnid);
      setPayuPaymentId(mihpayid || txnid);
      setOrderNumber(generatedOrderNumber);
      setStep('complete');
      trackPurchase({
        orderId: generatedOrderNumber,
        value: cart.subtotal.amount,
        currency: cart.subtotal.currencyCode || 'INR',
        numItems: cart.itemCount,
      });
      clearCart();
    } else if (status === 'failed') {
      setPaymentError(err || 'Payment was unsuccessful or cancelled. Please try again.');
      setStep('payment');
    }
  }, [searchParams, clearCart]);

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
            (res.cart.subtotal && res.cart.total ? res.cart.subtotal - res.cart.total : 0) ||
            0;

          setAppliedPromo({
            code: cleanCode,
            discountAmount: medusaDiscount > 0 ? medusaDiscount : Math.round(cart.subtotal.amount * 0.1),
            description: `Promotion Applied (${cleanCode})`,
          });
          setPromoCode('');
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

    try {
      let activeCartId = medusaCartId || cart.id;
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

      // Update email, shipping address, and billing address on Medusa cart
      const countryCode = COUNTRY_CODE_MAP[country] || 'in';
      await medusaSdk.store.cart.update(activeCartId, {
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

      // Attach first available shipping option
      try {
        const { shipping_options } = await medusaSdk.store.fulfillment.listCartOptions({
          cart_id: activeCartId,
        });
        if (shipping_options && shipping_options.length > 0) {
          await medusaSdk.store.cart.addShippingMethod(activeCartId, {
            option_id: shipping_options[0].id,
          });
        }
      } catch (shipErr) {
        console.warn('Shipping option query notice:', shipErr);
      }

      setStep('payment');
    } catch (err: unknown) {
      console.warn('Medusa cart setup notice:', err);
      setStep('payment');
    } finally {
      setIsUpdatingCart(false);
    }
  };

  // ── Razorpay Standard Checkout Handler ──
  const handlePayWithRazorpay = async () => {
    setIsProcessingRazorpay(true);
    setPaymentError(null);
    setPayuNotConfiguredNotice(false);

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

      const activeCartId = medusaCartId || cart.id;
      const amountInPaise = Math.round(totalAmount * 100);

      const orderRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Payment signature verification failed.');
            }

            let confirmedOrderNumber = `BH-RZP-${response.razorpay_payment_id}`;
            if (activeCartId && activeCartId.startsWith('cart_01')) {
              try {
                try {
                  await medusaSdk.store.payment.initiatePaymentSession(
                    { id: activeCartId } as any,
                    { provider_id: 'pp_system_default' }
                  );
                } catch (payErr) {
                  console.warn('Payment session initiation notice:', payErr);
                }
                const result = await medusaSdk.store.cart.complete(activeCartId);
                if (result.type === 'order' && result.order) {
                  const displayId = (result.order as any).display_id;
                  confirmedOrderNumber = displayId ? `BH-MEDUSA-${displayId}` : result.order.id;
                  setMedusaOrderId(result.order.id);
                }
              } catch (medusaErr) {
                console.warn('Medusa order completion notice:', medusaErr);
              }
            }

            setPayuTxnId(response.razorpay_order_id);
            setPayuPaymentId(response.razorpay_payment_id);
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

  // ── PayU Gateway Redirection Handler ──
  const handlePayWithPayU = async () => {
    setIsRedirectingPayU(true);
    setPaymentError(null);
    setPayuNotConfiguredNotice(false);

    try {
      const activeCartId = medusaCartId || cart.id;
      const res = await fetch('/api/payu/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: totalAmount,
          cartId: activeCartId,
          email,
          firstname: firstName,
          lastname: lastName,
          phone: phone || '9888898888',
          address,
          city,
          postalCode,
          country,
          items: cart.items.map((i) => ({
            title: i.title,
            quantity: i.quantity,
            size: i.size,
            price: i.price.amount,
          })),
          productinfo: cart.items.map((i) => i.title).join(' ').replace(/[^a-zA-Z0-9\s]/g, '').slice(0, 50) || 'BEYOND HUMANS APPAREL',
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        if (data.error === 'PAYU_NOT_CONFIGURED') {
          setPayuNotConfiguredNotice(true);
          setIsRedirectingPayU(false);
          return;
        }
        throw new Error(data.error || 'Failed to initiate PayU payment.');
      }

      // Dynamically construct and submit the PayU POST form
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = data.actionUrl;

      for (const [key, value] of Object.entries(data.params)) {
        if (value !== undefined && value !== null) {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = String(value);
          form.appendChild(input);
        }
      }

      document.body.appendChild(form);
      form.submit();
    } catch (err: any) {
      console.error('PayU Initiate Error:', err);
      setPaymentError(err?.message || 'Could not connect to PayU Gateway. Please try again.');
      setIsRedirectingPayU(false);
    }
  };

  // ── Fallback Test Simulation Handler ──
  const handleSimulateTestOrder = async () => {
    setIsSimulatingOrder(true);
    setPaymentError(null);

    const activeCartId = medusaCartId || cart.id;
    const isRealMedusaCart = activeCartId && activeCartId.startsWith('cart_01');

    if (isRealMedusaCart) {
      try {
        try {
          await medusaSdk.store.payment.initiatePaymentSession(
            { id: activeCartId } as any,
            { provider_id: 'pp_system_default' }
          );
        } catch (payErr) {
          console.warn('Payment session initiation notice:', payErr);
        }

        const result = await medusaSdk.store.cart.complete(activeCartId);
        if (result.type === 'order' && result.order) {
          const displayId = (result.order as any).display_id;
          const confirmedId = displayId ? `BH-MEDUSA-${displayId}` : result.order.id;
          setOrderNumber(confirmedId);
          setMedusaOrderId(result.order.id);
          trackPurchase({
            orderId: confirmedId,
            value: cart.subtotal.amount,
            currency: cart.subtotal.currencyCode || 'INR',
            numItems: cart.itemCount,
          });
          clearCart();
          setStep('complete');
          setIsSimulatingOrder(false);
          return;
        }
      } catch (err) {
        console.error('Medusa order completion notice:', err);
      }
    }

    // Direct simulated confirmation
    const randomOrder = `BH-${Math.floor(100000 + Math.random() * 900000)}-EXP`;
    setOrderNumber(randomOrder);
    trackPurchase({
      orderId: randomOrder,
      value: cart.subtotal.amount,
      currency: cart.subtotal.currencyCode || 'INR',
      numItems: cart.itemCount,
    });
    clearCart();
    setStep('complete');
    setIsSimulatingOrder(false);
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
          {payuTxnId && (
            <p className="text-[11px] font-mono text-neutral-500">
              PayU Transaction ID: <span className="font-semibold text-neutral-800">{payuTxnId}</span>
              {payuPaymentId && payuPaymentId !== payuTxnId && (
                <span> &bull; Payment ID: {payuPaymentId}</span>
              )}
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
    <div className="pt-28 sm:pt-36 pb-20 sm:pb-32 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto min-h-screen">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      {/* Checkout Minimal Header */}
      <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4 sm:pb-6 mb-8 sm:mb-12">
        <div className="flex items-center space-x-2 sm:space-x-3">
          <Lock className="w-4 h-4 text-[#580D1A]" />
          <span className="text-[11px] sm:text-xs font-mono uppercase tracking-[0.2em] sm:tracking-[0.25em] text-neutral-600 font-medium">
            Encrypted Headless Checkout &bull; PayU 256-Bit SSL
          </span>
        </div>
        <Link
          href="/"
          className="text-xs font-mono uppercase tracking-wider text-[#580D1A] hover:underline underline-offset-4 font-medium transition-colors"
        >
          Back to Store
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-start">
        {/* Left Column: Form Workflow (7 cols) */}
        <div className="lg:col-span-7 space-y-8">
          {/* Step Breadcrumbs */}
          <div className="flex items-center space-x-4 text-xs font-mono">
            <span
              className={
                step === 'details' ? 'text-[#580D1A] font-bold' : 'text-emerald-700 font-medium'
              }
            >
              Shipping Details
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
            <span
              className={step === 'payment' ? 'text-[#580D1A] font-bold' : 'text-neutral-400'}
            >
              PayU Payment & Allocation
            </span>
          </div>

          {step === 'details' ? (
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

                {/* Recipient Phone (Mandatory for PayU and courier dispatch) */}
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

              <button
                type="submit"
                disabled={isUpdatingCart}
                className="w-full py-4 bg-[#580D1A] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#430913] transition-colors shadow-md hover:shadow-lg disabled:opacity-60 flex items-center justify-center space-x-2"
              >
                {isUpdatingCart ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synchronizing Address...</span>
                  </>
                ) : (
                  <span>Continue to Payment</span>
                )}
              </button>
            </form>
          ) : (
            /* Step 2: Payment View */
            <div className="space-y-6">
              {/* Shipping summary pill */}
              <div className="p-4 rounded-xl border border-neutral-200 bg-white space-y-2 text-xs font-mono shadow-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Ship To</span>
                  <span className="text-neutral-950 font-medium">
                    {firstName} {lastName}, {address}, {city} ({phone || 'No phone'})
                  </span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Shipping</span>
                  <span className="text-neutral-950 font-medium">
                    {country === 'India'
                      ? 'Express Tracked Courier'
                      : 'DHL Express Tracked (DDP)'}
                  </span>
                </div>
                <button
                  onClick={() => setStep('details')}
                  className="text-[#580D1A] hover:underline pt-1 font-medium text-left"
                >
                  Edit Information
                </button>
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

              {/* PayU Not Yet Configured in .env Helper Banner */}
              {payuNotConfiguredNotice && (
                <div className="p-5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-mono space-y-2 shadow-xs">
                  <div className="flex items-center space-x-2 font-bold text-amber-950">
                    <AlertCircle className="w-4 h-4 text-amber-700" />
                    <span>PayU Test Credentials Required</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-amber-800">
                    The PayU payment integration is fully installed and active. To connect to the PayU Test Sandbox, please paste your test Key and Salt into <code className="bg-amber-100 px-1.5 py-0.5 rounded font-bold">.env.local</code>:
                  </p>
                  <pre className="p-2.5 rounded bg-amber-100/70 border border-amber-200 text-[10px] overflow-x-auto text-amber-950 font-semibold">
                    PAYU_ENV=test{'\n'}
                    PAYU_MERCHANT_KEY=your_test_key{'\n'}
                    PAYU_MERCHANT_SALT=your_test_salt
                  </pre>
                  <p className="text-[11px] text-amber-700 pt-1">
                    In the meantime, you can use the simulation button below to test the complete order workflow.
                  </p>
                </div>
              )}

              {/* Payment Method Selector */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-950">
                    Payment Method
                  </h3>
                  <span className="text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">
                    {paymentMethod === 'razorpay' ? 'Razorpay Active' : 'PayU India Active'}
                  </span>
                </div>

                {/* Gateway Tabs */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('razorpay');
                      setPaymentError(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'razorpay'
                        ? 'border-[#580D1A] bg-[#580D1A]/5 shadow-xs'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <span className="text-xs font-mono font-bold block text-neutral-900">
                      Razorpay Checkout
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500">
                      UPI, Cards, NetBanking, Wallets
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('payu');
                      setPaymentError(null);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      paymentMethod === 'payu'
                        ? 'border-[#580D1A] bg-[#580D1A]/5 shadow-xs'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <span className="text-xs font-mono font-bold block text-neutral-900">
                      PayU India
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500">
                      Hosted Redirect Gateway
                    </span>
                  </button>
                </div>

                {/* Selected Gateway Card */}
                <div className="border-2 border-[#580D1A] rounded-2xl p-5 sm:p-6 bg-white space-y-4 shadow-sm relative">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-200 pb-4 gap-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-[#580D1A]/10 flex items-center justify-center text-[#580D1A]">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-xs font-mono text-neutral-900 font-bold block">
                          {paymentMethod === 'razorpay'
                            ? 'Razorpay Standard Checkout (India)'
                            : 'PayU Secure Checkout (India)'}
                        </span>
                        <span className="text-[11px] font-mono text-neutral-500">
                          Instant UPI, QR, Credit/Debit Cards, NetBanking
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-semibold text-[#580D1A] bg-[#580D1A]/10 px-2.5 py-1 rounded-full self-start sm:self-auto">
                      TEST SANDBOX READY
                    </span>
                  </div>

                  {/* Payment Capabilities Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 text-center space-y-1">
                      <Smartphone className="w-4 h-4 mx-auto text-[#580D1A]" />
                      <span className="text-[10px] font-mono font-bold block text-neutral-800">UPI / QR</span>
                      <span className="text-[9px] font-mono text-neutral-500 block">GPay, PhonePe, Paytm</span>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 text-center space-y-1">
                      <CreditCard className="w-4 h-4 mx-auto text-[#580D1A]" />
                      <span className="text-[10px] font-mono font-bold block text-neutral-800">Cards</span>
                      <span className="text-[9px] font-mono text-neutral-500 block">RuPay, Visa, Master</span>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 text-center space-y-1">
                      <Building2 className="w-4 h-4 mx-auto text-[#580D1A]" />
                      <span className="text-[10px] font-mono font-bold block text-neutral-800">NetBanking</span>
                      <span className="text-[9px] font-mono text-neutral-500 block">50+ Indian Banks</span>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200/80 text-center space-y-1">
                      <Lock className="w-4 h-4 mx-auto text-[#580D1A]" />
                      <span className="text-[10px] font-mono font-bold block text-neutral-800">256-Bit SSL</span>
                      <span className="text-[9px] font-mono text-neutral-500 block">PCI-DSS Level 1</span>
                    </div>
                  </div>

                  <p className="text-[11px] font-mono text-neutral-500 pt-1 leading-relaxed">
                    {paymentMethod === 'razorpay'
                      ? 'Upon clicking, the secure Razorpay payment modal will open to authorize your payment of '
                      : 'Upon clicking, you will be directed securely to PayU to authorize your payment of '}
                    <strong className="text-neutral-900">{formatPrice(totalAmount, cart.subtotal.currencyCode)}</strong>.
                  </p>
                </div>

                {/* Primary Payment Action Button */}
                {paymentMethod === 'razorpay' ? (
                  <button
                    onClick={handlePayWithRazorpay}
                    disabled={isProcessingRazorpay || isSimulatingOrder}
                    className="w-full py-4 bg-[#580D1A] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#430913] transition-colors shadow-lg shadow-[#580D1A]/25 disabled:opacity-60 flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
                  >
                    {isProcessingRazorpay ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Opening Razorpay Checkout...</span>
                      </>
                    ) : (
                      <>
                        <span>Pay {formatPrice(totalAmount, cart.subtotal.currencyCode)} with Razorpay</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handlePayWithPayU}
                    disabled={isRedirectingPayU || isSimulatingOrder}
                    className="w-full py-4 bg-[#580D1A] text-white font-semibold text-xs uppercase tracking-[0.2em] rounded-full hover:bg-[#430913] transition-colors shadow-lg shadow-[#580D1A]/25 disabled:opacity-60 flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
                  >
                    {isRedirectingPayU ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Connecting to PayU Gateway...</span>
                      </>
                    ) : (
                      <>
                        <span>Pay {formatPrice(totalAmount, cart.subtotal.currencyCode)} with PayU</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                )}

                {/* Secondary Simulation Option (For quick developer testing) */}
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={handleSimulateTestOrder}
                    disabled={isRedirectingPayU || isSimulatingOrder}
                    className="inline-flex items-center space-x-1.5 text-[11px] font-mono text-neutral-500 hover:text-neutral-900 underline underline-offset-4 transition-colors"
                  >
                    {isSimulatingOrder ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin" />
                        <span>Confirming Simulation...</span>
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3 h-3" />
                        <span>Simulate Instant Test Approval (Offline Mode)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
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
