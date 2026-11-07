import { NextRequest, NextResponse } from 'next/server';
import { trackTirupatiAWB, getTirupatiPOD } from '../../../../lib/courier/tirupati';
import { getPaymentAttempts } from '../../../../lib/payments/tracker';

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const awbParam = searchParams.get('awb');
    const orderIdParam = searchParams.get('orderId');
    const podImageId = searchParams.get('podImageId');

    // 1. Sub-request: Fetch POD Image if requested
    if (podImageId) {
      try {
        const podData = await getTirupatiPOD(podImageId);
        return NextResponse.json({
          success: true,
          imageData: podData.ImgData || null,
        });
      } catch (podErr: any) {
        return NextResponse.json(
          { success: false, error: podErr.message || 'Could not fetch proof of delivery' },
          { status: 400 }
        );
      }
    }

    let resolvedAWB = awbParam?.trim() || '';

    // 2. If order ID was passed instead of an AWB, resolve from payment attempts tracker
    if (!resolvedAWB && orderIdParam) {
      const cleanOrderId = orderIdParam.trim().replace(/^#/, '');
      const attempts = await getPaymentAttempts();
      const match = attempts.find(
        (a) =>
          a.txnid.toLowerCase() === cleanOrderId.toLowerCase() ||
          a.mihpayid === cleanOrderId ||
          (a.cartId && a.cartId === cleanOrderId)
      );

      // Check if match has an AWB stored in bankRefNum or error
      if (match?.bankRefNum && /^\d{10,14}$/.test(match.bankRefNum)) {
        resolvedAWB = match.bankRefNum;
      }
    }

    if (!resolvedAWB) {
      return NextResponse.json(
        {
          success: false,
          error: 'Please enter a valid Shree Tirupati AWB Number or Order Reference.',
        },
        { status: 400 }
      );
    }

    // 3. Query the live Shree Tirupati Courier API
    const result = await trackTirupatiAWB(resolvedAWB);

    if (result.OpStatus !== 'SUCCEED') {
      return NextResponse.json(
        {
          success: false,
          error: `Tracking record not found for AWB ${resolvedAWB}. (${result.OpStatus})`,
        },
        { status: 404 }
      );
    }

    // Format milestones chronologically
    const rawEvents = result.TrackData || [];
    const formattedEvents = rawEvents.map((evt, idx) => ({
      id: `${evt.OpType}-${evt.OpDate}-${idx}`,
      opType: evt.OpType || 'Status Update',
      date: evt.OpDate,
      time: evt.OpTime,
      description: evt.Description,
      receiver: evt.Receiver || undefined,
      hasPOD: Boolean(evt.ImageID && evt.ImageID.trim()),
      imageId: evt.ImageID || undefined,
    }));

    // Identify primary branch details
    const lastLoc = result.LastLocation?.[0];

    // Determine normalized high-level status
    const curStatusUpper = (result.CurStatus || '').toUpperCase();
    let statusCategory: 'DELIVERED' | 'OUT_FOR_DELIVERY' | 'IN_TRANSIT' | 'RETURN' | 'PENDING' = 'IN_TRANSIT';

    if (curStatusUpper.includes('DELIVERED')) {
      statusCategory = 'DELIVERED';
    } else if (curStatusUpper.includes('OUT FOR DELIVERY')) {
      statusCategory = 'OUT_FOR_DELIVERY';
    } else if (curStatusUpper.includes('RETURN')) {
      statusCategory = 'RETURN';
    } else if (curStatusUpper.includes('PENDING')) {
      statusCategory = 'PENDING';
    }

    // Check if the most recent DRS event has a POD image
    const latestPODEvent = rawEvents.slice().reverse().find((e) => e.ImageID && e.ImageID.trim());

    return NextResponse.json({
      success: true,
      data: {
        awbNo: result.AWBNo,
        bookingDate: result.AWBDate || undefined,
        bookingTime: result.AWBTime || undefined,
        origin: result.AWBFrom || 'Mumbai Facility',
        destination: result.AWBTo || 'Destination City',
        consignee: result.ConsigneeNM || undefined,
        currentStatus: result.CurStatus || 'Shipment in Transit',
        statusCategory,
        events: formattedEvents,
        lastLocation: lastLoc
          ? {
              branchName: lastLoc.BranchNM,
              address: lastLoc.Address,
              contactNo: lastLoc.ContactNo,
            }
          : undefined,
        podImageId: latestPODEvent?.ImageID || undefined,
      },
    });
  } catch (err: any) {
    console.error('[Tirupati Tracking API Error]:', err);
    return NextResponse.json(
      {
        success: false,
        error: err.message || 'Failed to fetch shipment tracking from Shree Tirupati Courier.',
      },
      { status: 500 }
    );
  }
}

