import { NextRequest, NextResponse } from 'next/server';
import { generatePayUHash, getPayUActionUrl } from '../../../../lib/payu';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      amount,
      cartId,
      email,
      firstname,
      phone,
      productinfo = 'BEYOND HUMANS APPAREL ORDER',
    } = body;

    const DEFAULT_TEST_KEY = 'bPEgOT';
    const DEFAULT_TEST_SALT = 'jBnHyLXtMqivwGBzJ68Mc48lz2QlBmpt';

    const key = process.env.PAYU_MERCHANT_KEY?.trim() || DEFAULT_TEST_KEY;
    const salt = process.env.PAYU_MERCHANT_SALT?.trim() || DEFAULT_TEST_SALT;

    // Check if PayU credentials are set in environment or default test sandbox
    if (!key || !salt) {
      return NextResponse.json(
        {
          success: false,
          error: 'PAYU_NOT_CONFIGURED',
          message:
            'PayU Merchant Key & Salt are not yet configured in environment variables. Please add PAYU_MERCHANT_KEY and PAYU_MERCHANT_SALT to your server environment.',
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

    if (!firstname || !firstname.trim()) {
      return NextResponse.json(
        { success: false, error: 'Customer first name is required.' },
        { status: 400 }
      );
    }

    // Format amount strictly to 2 decimal places as required by PayU
    const formattedAmount = Number(amount).toFixed(2);

    // Sanitize phone number (PayU requires a valid numeric phone number)
    const rawPhone = String(phone || '').replace(/\D/g, '');
    const cleanPhone = rawPhone.length >= 10 ? rawPhone.slice(-10) : '9888898888';

    // Unique transaction reference
    const timestamp = Date.now();
    const randomHex = Math.random().toString(36).substring(2, 7).toUpperCase();
    const txnid = `BH_${timestamp}_${randomHex}`;

    // Clean product info (cannot contain pipes |)
    const cleanProductInfo = String(productinfo || 'BEYOND HUMANS DROP ALLOCATION')
      .replace(/\|/g, ' ')
      .slice(0, 100);

    // Dynamic origin or configured site URL for callbacks
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
    const surl = `${siteUrl}/api/payu/callback`;
    const furl = `${siteUrl}/api/payu/callback`;

    const udf1 = cartId || '';
    const udf2 = 'BH_DIRECT_CHECKOUT';

    const hash = generatePayUHash({
      key,
      salt,
      txnid,
      amount: formattedAmount,
      productinfo: cleanProductInfo,
      firstname: firstname.trim(),
      email: email.trim().toLowerCase(),
      phone: cleanPhone,
      surl,
      furl,
      udf1,
      udf2,
    });

    const actionUrl = getPayUActionUrl();

    return NextResponse.json({
      success: true,
      actionUrl,
      params: {
        key,
        txnid,
        amount: formattedAmount,
        productinfo: cleanProductInfo,
        firstname: firstname.trim(),
        email: email.trim().toLowerCase(),
        phone: cleanPhone,
        surl,
        furl,
        hash,
        udf1,
        udf2,
        service_provider: 'payu_paisa',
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

