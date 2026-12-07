const BACKEND_URL = (
  process.env.MEDUSA_ADMIN_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  'http://localhost:9000'
).replace(/\/$/, '');

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  'pk_d1d4eb809e191e41c5af08410e2e8b11214cdf8876e907fe3db4ed1cbd58c5d0';

export interface CompleteMedusaOrderInput {
  cartId?: string | null;
  razorpayOrderId: string;
  razorpayPaymentId: string;
}

export interface CompleteMedusaOrderResult {
  completed: boolean;
  orderId?: string;
  displayId?: number;
  orderNumber: string;
  error?: string;
}

async function medusaStoreFetch(path: string, init: RequestInit = {}) {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'x-publishable-api-key': PUBLISHABLE_KEY,
      ...(init.headers || {}),
    },
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

async function attachRazorpayMetadata(
  orderId: string,
  razorpayOrderId: string,
  razorpayPaymentId: string
) {
  const adminKey = process.env.MEDUSA_ADMIN_API_KEY;
  if (!adminKey) return;

  try {
    await fetch(`${BACKEND_URL}/admin/orders/${orderId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${adminKey}:`).toString('base64')}`,
        'x-medusa-access-token': adminKey,
      },
      body: JSON.stringify({
        metadata: {
          razorpay_order_id: razorpayOrderId,
          razorpay_payment_id: razorpayPaymentId,
          payment_gateway: 'razorpay',
        },
      }),
      cache: 'no-store',
    });
  } catch (err) {
    console.warn('[Medusa Order Metadata] Could not attach Razorpay IDs:', err);
  }
}

/**
 * Completes a Medusa v2 cart server-side after Razorpay payment verification.
 * Ensures shipping method and payment session exist before calling cart complete,
 * and retries transient failures so paid orders are not silently dropped.
 */
export async function completeMedusaOrder({
  cartId,
  razorpayOrderId,
  razorpayPaymentId,
}: CompleteMedusaOrderInput): Promise<CompleteMedusaOrderResult> {
  const fallbackOrderNumber = `BH-RZP-${razorpayPaymentId}`;

  if (!cartId || !cartId.startsWith('cart_01')) {
    console.error('[CRITICAL_ORDER_SYNC_FAILED] Missing or non-Medusa cartId:', {
      cartId,
      razorpayOrderId,
      razorpayPaymentId,
    });
    return {
      completed: false,
      orderNumber: fallbackOrderNumber,
      error: 'Missing valid Medusa cart ID.',
    };
  }

  let lastError = 'Unknown Medusa completion error';

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      // 1. Fetch current cart state
      const cartRes = await medusaStoreFetch(`/store/carts/${cartId}`);
      if (!cartRes.ok || !cartRes.data?.cart) {
        lastError = cartRes.data?.message || `Failed to load cart (${cartRes.status})`;
        continue;
      }

      const cart = cartRes.data.cart;

      // 2. Ensure a shipping method is attached (prefer ₹0 free shipping option)
      if (!cart.shipping_methods || cart.shipping_methods.length === 0) {
        const shipOptsRes = await medusaStoreFetch(
          `/store/shipping-options?cart_id=${encodeURIComponent(cartId)}`
        );
        const options = Array.isArray(shipOptsRes.data?.shipping_options)
          ? shipOptsRes.data.shipping_options
          : [];
        const freeOption =
          options.find(
            (opt: { amount?: number; name?: string }) =>
              Number(opt.amount ?? 0) === 0 || /free/i.test(opt.name || '')
          ) || options[0];
        if (freeOption?.id) {
          await medusaStoreFetch(`/store/carts/${cartId}/shipping-methods`, {
            method: 'POST',
            body: JSON.stringify({ option_id: freeOption.id }),
          });
        }
      }

      // 3. Ensure payment collection & default payment session exist
      let paymentCollectionId = cart.payment_collection?.id;
      if (!paymentCollectionId) {
        const pcRes = await medusaStoreFetch('/store/payment-collections', {
          method: 'POST',
          body: JSON.stringify({ cart_id: cartId }),
        });
        paymentCollectionId = pcRes.data?.payment_collection?.id;
      }

      if (paymentCollectionId) {
        const hasSession =
          Array.isArray(cart.payment_collection?.payment_sessions) &&
          cart.payment_collection.payment_sessions.length > 0;
        if (!hasSession) {
          await medusaStoreFetch(
            `/store/payment-collections/${paymentCollectionId}/payment-sessions`,
            {
              method: 'POST',
              body: JSON.stringify({ provider_id: 'pp_system_default' }),
            }
          );
        }
      }

      // 4. Complete the cart into a Medusa Order
      const completeRes = await medusaStoreFetch(`/store/carts/${cartId}/complete`, {
        method: 'POST',
      });

      if (completeRes.ok && completeRes.data?.type === 'order' && completeRes.data?.order) {
        const order = completeRes.data.order;
        const displayId = typeof order.display_id === 'number' ? order.display_id : undefined;
        const orderNumber = displayId ? `BH-MEDUSA-${displayId}` : order.id;

        await attachRazorpayMetadata(order.id, razorpayOrderId, razorpayPaymentId);

        return {
          completed: true,
          orderId: order.id,
          displayId,
          orderNumber,
        };
      }

      lastError =
        completeRes.data?.message ||
        completeRes.data?.error?.message ||
        `Cart complete returned status ${completeRes.status}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
    }
  }

  console.error('[CRITICAL_ORDER_SYNC_FAILED] Razorpay paid but Medusa order failed:', {
    cartId,
    razorpayOrderId,
    razorpayPaymentId,
    error: lastError,
  });

  return {
    completed: false,
    orderNumber: fallbackOrderNumber,
    error: lastError,
  };
}
