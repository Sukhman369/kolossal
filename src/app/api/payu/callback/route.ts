import { NextRequest, NextResponse } from 'next/server';
import { verifyPayUResponseHash, PayUCallbackPayload } from '../../../../lib/payu';
import { updatePaymentStatus } from '../../../../lib/payments/tracker';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const payload: Record<string, string> = {};

    formData.forEach((value, key) => {
      payload[key] = String(value);
    });

    const callbackData: PayUCallbackPayload = {
      status: payload.status || '',
      txnid: payload.txnid || '',
      amount: payload.amount || '',
      productinfo: payload.productinfo || '',
      firstname: payload.firstname || '',
      email: payload.email || '',
      phone: payload.phone,
      hash: payload.hash || '',
      key: payload.key || '',
      mihpayid: payload.mihpayid,
      bank_ref_num: payload.bank_ref_num,
      error: payload.error,
      error_Message: payload.error_Message,
      udf1: payload.udf1,
      udf2: payload.udf2,
      udf3: payload.udf3,
      udf4: payload.udf4,
      udf5: payload.udf5,
      additionalCharges: payload.additionalCharges,
    };

    const salt = process.env.PAYU_MERCHANT_SALT?.trim();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

    // Verify hash authenticity
    let isAuthentic = false;
    if (salt) {
      isAuthentic = verifyPayUResponseHash(callbackData, salt);
    } else {
      console.warn('PAYU_MERCHANT_SALT is not configured; cannot verify callback hash.');
    }

    const redirectUrl = new URL('/checkout', siteUrl);

    if (isAuthentic && callbackData.status.toLowerCase() === 'success') {
      // 1. Payment Successful & Cryptographically Verified
      try {
        await updatePaymentStatus(callbackData.txnid, {
          status: 'success',
          mihpayid: callbackData.mihpayid,
          bankRefNum: callbackData.bank_ref_num,
        });
      } catch (trackErr) {
        console.warn('[PayU Callback] Error updating payment status:', trackErr);
      }

      redirectUrl.searchParams.set('status', 'success');
      redirectUrl.searchParams.set('txnid', callbackData.txnid);
      redirectUrl.searchParams.set('mihpayid', callbackData.mihpayid || callbackData.txnid);
      redirectUrl.searchParams.set('amount', callbackData.amount);
      if (callbackData.udf1) {
        redirectUrl.searchParams.set('cartId', callbackData.udf1);
      }
      return NextResponse.redirect(redirectUrl, { status: 303 });
    }

    if (!isAuthentic && salt) {
      // 2. Hash mismatch / tampering detected
      console.error('PayU Callback Hash Mismatch Detected for txnid:', callbackData.txnid);
      try {
        await updatePaymentStatus(callbackData.txnid, {
          status: 'failed',
          error: 'Security verification failed (Hash Mismatch)',
          mihpayid: callbackData.mihpayid,
        });
      } catch (trackErr) {
        console.warn('[PayU Callback] Error updating payment status:', trackErr);
      }

      redirectUrl.searchParams.set('status', 'failed');
      redirectUrl.searchParams.set('error', 'Security verification failed. Please contact support.');
      return NextResponse.redirect(redirectUrl, { status: 303 });
    }

    // 3. Payment Failed, Cancelled or Declined by Bank/User
    const failureReason =
      callbackData.error_Message ||
      callbackData.error ||
      'Transaction was not completed.';

    try {
      await updatePaymentStatus(callbackData.txnid, {
        status: callbackData.status.toLowerCase() === 'cancel' ? 'cancelled' : 'failed',
        error: failureReason,
        mihpayid: callbackData.mihpayid,
        bankRefNum: callbackData.bank_ref_num,
      });
    } catch (trackErr) {
      console.warn('[PayU Callback] Error updating payment status:', trackErr);
    }

    redirectUrl.searchParams.set('status', 'failed');
    redirectUrl.searchParams.set('error', failureReason);
    return NextResponse.redirect(redirectUrl, { status: 303 });
  } catch (err) {
    console.error('PayU Callback Processing Error:', err);
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    const fallbackUrl = new URL('/checkout?status=failed&error=Transaction%20Processing%20Error', siteUrl);
    return NextResponse.redirect(fallbackUrl, { status: 303 });
  }
}

// Fallback GET handler in case of direct navigation or browser refresh
export async function GET(req: NextRequest) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  return NextResponse.redirect(new URL('/checkout', siteUrl));
}
