import PDFDocument from 'pdfkit';

export interface ShippingLabelItem {
  title: string;
  variantTitle?: string;
  quantity: number;
}

export interface ShippingLabelData {
  id: string;
  displayId: string | number;
  awbNumber?: string;
  courierName?: string;
  dispatchDate?: string | Date;
  weightKg?: number | string;
  consignee: {
    name: string;
    phone: string;
    address1: string;
    address2?: string;
    city: string;
    state: string;
    postalCode: string;
    country?: string;
  };
  shipper: {
    name: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    gstin: string;
    supportEmail: string;
    phone?: string;
  };
  items: ShippingLabelItem[];
}

export function getSampleShippingLabelData(): ShippingLabelData {
  return {
    id: "sample_order_01",
    displayId: "BH-ORD-849204",
    awbNumber: "5200384910",
    courierName: "SHREE TIRUPATI COURIER",
    dispatchDate: new Date(),
    weightKg: "0.95",
    consignee: {
      name: "KABIR MEHRA",
      phone: "+91 98888 12345",
      address1: "Flat 402, Signature Towers, Barakhamba Road",
      address2: "Connaught Place",
      city: "New Delhi",
      state: "Delhi",
      postalCode: "110001",
      country: "India",
    },
    shipper: {
      name: "BEYOND HUMANS",
      address: "#1489/1, Sector 45, Burail",
      city: "Chandigarh",
      state: "Chandigarh",
      postalCode: "",
      gstin: "04AABCB1234F1Z8",
      supportEmail: "concierge@beyondhumansshop.com",
      phone: "+91 98765 43210",
    },
    items: [
      {
        title: "Medusa 500 GSM French Terry Sweatshirt",
        variantTitle: "Charcoal / Large",
        quantity: 1,
      },
    ],
  };
}

/**
 * Generates an exact 4x6 inch (288pt x 432pt) direct thermal printable PDF
 */
export async function generateShippingLabelPdfBuffer(data: ShippingLabelData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    // 4 inches = 288 points, 6 inches = 432 points
    const doc = new PDFDocument({
      size: [288, 432],
      margin: 14,
      info: {
        Title: `Shipping Label - Order #${data.displayId}`,
        Author: 'BEYOND HUMANS',
        Subject: 'Thermal 4x6 Shipping Consignment Label',
      },
    });

    const buffers: Buffer[] = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', (err) => reject(err));

    const courier = (data.courierName || 'SHREE TIRUPATI COURIER').trim().toUpperCase();
    const pin = (data.consignee.postalCode || '').trim();
    const displayIdClean = String(data.displayId || '').replace(/^#/, '').trim();
    const weightRaw = String(data.weightKg ?? '0.95').replace(/\s*kg$/i, '').trim() || '0.95';

    // ── Outer 4x6 Thermal Boundary Border ──
    doc.lineWidth(1.5).rect(14, 14, 260, 404).stroke('#000000');

    // ── 1. HEADER (Y: 14 to 63) ──
    doc.font('Helvetica-Bold').fontSize(17).fillColor('#000000');
    doc.text('BEYOND HUMANS', 24, 24, { width: 240, align: 'center', characterSpacing: 0.6 });

    doc.font('Helvetica').fontSize(8.5).fillColor('#000000');
    doc.text('KOLOSSAL COLLECTION', 24, 46, { width: 240, align: 'center', characterSpacing: 0.6 });

    doc.lineWidth(1).moveTo(24, 64).lineTo(264, 64).stroke('#000000');

    // ── 2. CARRIER ROW (Y: 64 to 92) ──
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#000000');
    doc.text('CARRIER', 24, 73, { width: 65, align: 'left' });

    doc.font('Helvetica').fontSize(8.5).fillColor('#000000');
    doc.text(courier, 92, 73, { width: 172, align: 'right' });

    // ── 3. AWB / COURIER BARCODE STICKER BOX (Y: 92 to 166) ──
    doc.lineWidth(1.25).rect(24, 92, 240, 74).stroke('#000000');

    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#000000');
    doc.text('AWB / COURIER BARCODE', 30, 101, { width: 228, align: 'center' });

    doc.font('Helvetica').fontSize(8).fillColor('#000000');
    doc.text('PLACE SHIPPING STICKER HERE', 30, 145, { width: 228, align: 'center' });

    // ── 4. DELIVER TO (CONSIGNEE) — Dynamic Y flow to prevent overlap ──
    let cursorY = 182;

    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#000000');
    doc.text('DELIVER TO', 24, cursorY, { width: 240 });
    cursorY += 15;

    const consigneeName = (data.consignee.name || 'PATRON').trim().toUpperCase();
    doc.font('Helvetica-Bold').fontSize(12).fillColor('#000000');
    const nameHeight = doc.heightOfString(consigneeName, { width: 240 });
    doc.text(consigneeName, 24, cursorY, { width: 240 });
    cursorY += nameHeight + 5;

    const locationParts = [data.consignee.city, data.consignee.state].filter(Boolean).join(', ');
    const pinSuffix = pin ? ` - ${pin}` : '';
    const countrySuffix = data.consignee.country ? `, ${data.consignee.country}` : '';
    const cityStatePinLine = `${locationParts}${pinSuffix}${countrySuffix}`.trim();

    const addressLines = [
      data.consignee.address1?.trim(),
      data.consignee.address2?.trim(),
      cityStatePinLine,
    ].filter((line): line is string => Boolean(line));

    doc.font('Helvetica').fontSize(9).fillColor('#000000');
    for (const line of addressLines) {
      const lineHeight = doc.heightOfString(line, { width: 240 });
      doc.text(line, 24, cursorY, { width: 240 });
      cursorY += lineHeight + 3;
    }

    cursorY += 2;
    const phoneText = `M: ${(data.consignee.phone || 'ON FILE').trim()}`;
    doc.font('Helvetica-Bold').fontSize(9).fillColor('#000000');
    const phoneHeight = doc.heightOfString(phoneText, { width: 240 });
    doc.text(phoneText, 24, cursorY, { width: 240 });
    cursorY += phoneHeight + 12;

    // ── 5. IF UNDELIVERED / MISROUTED (RETURN TO SENDER) ──
    const dividerY = Math.max(cursorY, 278);
    doc.lineWidth(1.25).moveTo(24, dividerY).lineTo(264, dividerY).stroke('#000000');

    let returnY = dividerY + 10;
    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#000000');
    doc.text('IF UNDELIVERED / MISROUTED', 24, returnY, { width: 240 });
    returnY += 13;

    doc.font('Helvetica').fontSize(8).fillColor('#000000');
    doc.text('PLEASE RETURN TO SENDER:', 24, returnY, { width: 240 });
    returnY += 13;

    const shipperName = (data.shipper.name || 'BEYOND HUMANS').trim().toUpperCase();
    doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#000000');
    doc.text(shipperName, 24, returnY, { width: 240 });
    returnY += 16;

    const returnAddress = [
      data.shipper.address,
      data.shipper.city,
      data.shipper.postalCode ? `${data.shipper.state} - ${data.shipper.postalCode}` : '',
      'India',
    ]
      .filter((part, idx, arr) => Boolean(part) && arr.indexOf(part) === idx)
      .join(', ');

    doc.font('Helvetica').fontSize(8.5).fillColor('#000000');
    doc.text(returnAddress, 24, returnY, { width: 240 });

    // ── 6. FOOTER (ORDER # & WEIGHT) ──
    doc.lineWidth(1).moveTo(24, 382).lineTo(264, 382).stroke('#000000');

    doc.font('Helvetica').fontSize(8.5).fillColor('#000000');
    doc.text(`ORDER #${displayIdClean}`, 24, 392, { width: 165, align: 'left' });
    doc.text(`${weightRaw} KG`, 190, 392, { width: 74, align: 'right' });

    doc.end();
  });
}

