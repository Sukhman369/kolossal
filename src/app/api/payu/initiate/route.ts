import { NextRequest, NextResponse } from 'next/server';
import { generatePayUHash, getPayUActionUrl } from '../../../../lib/payu';
import { recordPaymentInitiation } from '../../../../lib/payments/tracker';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      amount,
      cartId,
      email,
      firstname,
      lastname,
      phone,
      address,
      city,
      postalCode,
      country = 'India',
      items = [],
      productinfo = 'BEYOND HUMANS APPAREL ORDER',
    } = body;

    const key = process.env.PAYU_MERCHANT_KEY?.trim();
    const salt = process.env.PAYU_MERCHANT_SALT?.trim();

    // Check if PayU credentials are set in environment
    if (!key || !salt) {
      return NextResponse.json(
        {
          success: false,
          error: 'PAYU_NOT_CONFIGURED',
          message:
            'PayU Merchant Key & Salt are not yet configured in environment variables. Please add PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT to .env.local.',
        },
        { status: 400 }
      );
    }

    if (!amount || Number(amount) <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid payment amount is required.' },
        { status: 400 }
      );
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Valid customer email is required.' },
        { status: 400 }
      );
    }

    if (!firstname || !String(firstname).trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer first name is required.' },
        { status: 400 }
      );
    }

    // 1. Guard against paise vs rupees discrepancy.
    // Medusa stores prices in paise; if upstream passed paise (e.g. 549000),
    // normalize it to INR (5490.00).
    let normalizedAmount = Number(amount);
    if (normalizedAmount > 100000) {
      console.warn(`[PayU] Received amount ${normalizedAmount} — auto-normalizing from paise to INR: ${normalizedAmount / 100}`);
      normalizedAmount = normalizedAmount / 100;
    }

    // Format amount strictly to 2 decimal places as required by PayU
    const formattedAmount = normalizedAmount.toFixed(2);

    // 2. PayU requires strictly alphabetic characters for firstname (max 50 chars, no spaces/symbols)
    const rawFirst = String(firstname || 'Client').trim().split(' ')[0];
    const cleanFirstName = rawFirst.replace(/[^a-zA-Z]/g, '').slice(0, 50) || 'Client';

    // 3. Sanitize phone number (PayU requires a valid 10-digit numeric phone number)
    const rawPhone = String(phone || '').replace(/\D/g, '');
    const cleanPhone = rawPhone.length >= 10 ? rawPhone.slice(-10) : '9888898888';

    // 4. Unique transaction reference (alphanumeric, max 35 chars)
    const timestamp = Date.now();
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const txnid = `BH_${timestamp}_${randomHex}`;

    // 5. PayU allows only A-Z, a-z, 0-9, space, -, _, @, /, . in productinfo
    // Commas and other symbols cause PayU hash mismatch errors!
    const cleanProductInfo = String(productinfo || 'BEYOND HUMANS APPAREL ORDER')
      .replace(/[^a-zA-Z0-9\s\-_@/.]/g, ' ')
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 60) || 'BEYOND HUMANS APPAREL ORDER';

    // 6. Dynamic origin or configured site URL for callbacks
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    const surl = `${siteUrl}/api/payu/callback`;
    const furl = `${siteUrl}/api/payu/callback`;

    // UDF fields
    const udf1 = cartId ? String(cartId).slice(0, 60) : '';
    const udf2 = 'BH_DIRECT_CHECKOUT';

    const hash = generatePayUHash({
      key,
      salt,
      txnid,
      amount: formattedAmount,
      productinfo: cleanProductInfo,
      firstname: cleanFirstName,
      email: email.trim().toLowerCase(),
      phone: cleanPhone,
      surl,
      furl,
      udf1,
      udf2,
    });

    const actionUrl = getPayUActionUrl();

    // 7. Track the payment initiation attempt so store admins can see who started checkout
    try {
      await recordPaymentInitiation({
        txnid,
        cartId: udf1 || undefined,
        customer: {
          firstName: cleanFirstName,
          lastName: lastname ? String(lastname).trim() : undefined,
          email: email.trim().toLowerCase(),
          phone: cleanPhone,
          address: address ? String(address).trim() : undefined,
          city: city ? String(city).trim() : undefined,
          postalCode: postalCode ? String(postalCode).trim() : undefined,
          country: country ? String(country).trim() : 'India',
        },
        amount: normalizedAmount,
        currency: 'INR',
        items: items && items.length > 0 ? items : cleanProductInfo,
        status: 'initiated',
        gateway: 'payu',
      });
    } catch (trackErr) {
      console.warn('[PayU Initiate] Could not log payment attempt:', trackErr);
    }

    return NextResponse.json({
      success: true,
      actionUrl,
      params: {
        key,
        txnid,
        amount: formattedAmount,
        productinfo: cleanProductInfo,
        firstname: cleanFirstName,
        email: email.trim().toLowerCase(),
        phone: cleanPhone,
        surl,
        furl,
        hash,
        udf1,
        udf2,
        // Removed deprecated `service_provider: 'payu_paisa'` which causes error 3032785 on modern PayU hosted checkout
      },
    });
  } catch (error) {
    console.error('PayU Initiate Error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to generate PayU payment session.',
      },
      { status: 500 }
    );
  }
}
