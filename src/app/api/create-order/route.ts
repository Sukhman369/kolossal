import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

const BACKEND_URL = (
  process.env.MEDUSA_ADMIN_URL ||
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ||
  'http://localhost:9000'
).replace(/\/$/, '');

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY ||
  'pk_d1d4eb809e191e41c5af08410e2e8b11214cdf8876e907fe3db4ed1cbd58c5d0';

export async function POST(request: NextRequest) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { error: 'Razorpay credentials are not configured on the server.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const cartId = typeof body?.cartId === 'string' ? body.cartId.trim() : '';
    let rawAmount = Number(body?.amount);
    let currency = (body?.currency || 'INR').toUpperCase();
    const receipt = body?.receipt || `bh_rcpt_${Date.now()}`;

    // Use Medusa's authoritative cart.total when a real Medusa cartId is provided
    if (cartId.startsWith('cart_01')) {
      const cartRes = await fetch(`${BACKEND_URL}/store/carts/${encodeURIComponent(cartId)}`, {
        headers: {
          'Content-Type': 'application/json',
          'x-publishable-api-key': PUBLISHABLE_KEY,
        },
        cache: 'no-store',
      });

      if (cartRes.ok) {
        const cartData = await cartRes.json().catch(() => null);
        const medusaTotal = Number(cartData?.cart?.total);
        if (Number.isFinite(medusaTotal) && medusaTotal > 0) {
          rawAmount = Math.round(medusaTotal * 100);
          if (cartData?.cart?.currency_code) {
            currency = String(cartData.cart.currency_code).toUpperCase();
          }
        }
      }
    }

    if (!Number.isFinite(rawAmount) || rawAmount < 100) {
      return NextResponse.json(
        { error: 'Amount must be at least 100 paise (INR 1.00).' },
        { status: 400 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(rawAmount),
      currency,
      receipt: String(receipt).slice(0, 40),
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  } catch (err: unknown) {
    const errorObj = err as { statusCode?: number; error?: { description?: string }; message?: string };
    const statusCode = errorObj?.statusCode;

    if (statusCode === 401) {
      return NextResponse.json(
        { error: errorObj?.error?.description || 'Razorpay authentication failed.' },
        { status: 401 }
      );
    }

    console.error('Razorpay create-order error:', err);
    return NextResponse.json(
      { error: errorObj?.error?.description || errorObj?.message || 'Failed to create Razorpay order.' },
      { status: 500 }
    );
  }
}
