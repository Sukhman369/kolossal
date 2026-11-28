import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';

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
    const rawAmount = Number(body?.amount);
    const currency = (body?.currency || 'INR').toUpperCase();
    const receipt = body?.receipt || `bh_rcpt_${Date.now()}`;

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
