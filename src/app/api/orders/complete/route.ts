import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { completeMedusaOrder } from '@/lib/orders/complete-medusa-order';

export async function POST(request: NextRequest) {
  try {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return NextResponse.json(
        { error: 'Razorpay secret is not configured on the server.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      cartId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing required payment verification fields.' },
        { status: 400 }
      );
    }

    const payload = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(payload)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const receivedBuffer = Buffer.from(String(razorpay_signature), 'utf8');

    const isValid =
      expectedBuffer.length === receivedBuffer.length &&
      crypto.timingSafeEqual(expectedBuffer, receivedBuffer);

    if (!isValid) {
      return NextResponse.json(
        { verified: false, error: 'Invalid payment signature.' },
        { status: 400 }
      );
    }

    const medusaResult = await completeMedusaOrder({
      cartId,
      razorpayOrderId: String(razorpay_order_id),
      razorpayPaymentId: String(razorpay_payment_id),
    });

    return NextResponse.json({
      success: true,
      verified: true,
      medusaCompleted: medusaResult.completed,
      orderId: medusaResult.orderId || null,
      displayId: medusaResult.displayId ?? null,
      orderNumber: medusaResult.orderNumber,
      syncError: medusaResult.error || null,
    });
  } catch (err: unknown) {
    console.error('Order completion route error:', err);
    return NextResponse.json(
      { error: 'Failed to verify payment and complete order.' },
      { status: 500 }
    );
  }
}
