import { NextRequest, NextResponse } from 'next/server';
import { checkTirupatiPincode } from '../../../../lib/courier/tirupati';

export async function GET(req: NextRequest) {
  try {
    const pincode = req.nextUrl.searchParams.get('pincode')?.trim() || '';
    const cleanPincode = pincode.replace(/\D/g, '').slice(0, 6);

    if (cleanPincode.length !== 6) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please enter a valid 6-digit Indian PIN code.',
        },
        { status: 400 }
      );
    }

    const result = await checkTirupatiPincode(cleanPincode);

    if (result.OpStatus === 'SUCCEED' && result.BranchDetail && result.BranchDetail.length > 0) {
      const primaryBranch = result.BranchDetail[0];
      const deliveryAreas = (primaryBranch.ServiceData || [])
        .filter((s) => (s.AreaType || '').toLowerCase().includes('delivery'))
        .map((s) => s.AreaName);

      return NextResponse.json({
        success: true,
        serviceable: true,
        pincode: cleanPincode,
        city: primaryBranch.City,
        state: primaryBranch.State,
        branchName: primaryBranch.BranchName,
        phoneNos: primaryBranch.PhoneNos,
        deliveryAreas,
        estimatedDelivery: '2–4 Business Days (Express Courier)',
      });
    }

    return NextResponse.json({
      success: true,
      serviceable: false,
      pincode: cleanPincode,
      message: 'Outside standard direct courier coverage. Alternative regional dispatch will be arranged.',
      estimatedDelivery: '4–7 Business Days (Regional Surface)',
    });
  } catch (err: any) {
    console.error('[Tirupati Pincode API Error]:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to verify postal PIN code serviceability.',
      },
      { status: 500 }
    );
  }
}

