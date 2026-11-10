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
    displayId: "BH-PAYU-849204",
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
      name: "BEYOND HUMANS COLLECTIVE",
      address: "Plot No. 182/40, Industrial Area Phase 1",
      city: "Chandigarh",
      state: "Chandigarh",
      postalCode: "160017",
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
      margin: 12,
      info: {
        Title: `Shipping Label - Order #${data.displayId}`,
        Author: 'BEYOND HUMANS APPAREL',
        Subject: 'Thermal 4x6 Shipping Consignment Label',
      },
    });

    const buffers: Buffer[] = [];
    doc.on('data', (chunk) => buffers.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(buffers)));
    doc.on('error', (err) => reject(err));

    const courier = (data.courierName || 'SHREE TIRUPATI COURIER').toUpperCase();
    const pin = (data.consignee.postalCode || '160017').trim();
    const city = (data.consignee.city || 'CHANDIGARH').trim().toUpperCase();
    const dateStr = new Date(data.dispatchDate || new Date()).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).toUpperCase();

    // ── Outer 4x6 Thermal Boundary Border ──
    doc.lineWidth(1.5).rect(12, 12, 264, 408).stroke('#000000');

    // ── 1. HEADER (Y: 12 to 50) ──
    doc.font('Helvetica-Bold').fontSize(12).fillColor('#000000');
    doc.text('BEYOND HUMANS', 20, 20, { characterSpacing: 1 });

    doc.font('Helvetica').fontSize(6.5).fillColor('#000000');
    doc.text('DROP 001 // CHANDIGARH STUDIO', 20, 34);

    doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#000000');
    doc.text(`CARRIER: ${courier}`, 130, 20, { width: 138, align: 'right' });

    doc.font('Helvetica').fontSize(6.5);
    doc.text('SERVICE: AIR EXPRESS DIRECT', 130, 32, { width: 138, align: 'right' });

    // Divider
    doc.lineWidth(1).moveTo(12, 46).lineTo(276, 46).stroke('#000000');

    // ── 2. DESTINATION ROUTING HUB (Y: 46 to 88) ──
    doc.font('Helvetica').fontSize(6.5).fillColor('#000000');
    doc.text('DESTINATION ROUTING HUB:', 20, 52);

    doc.font('Helvetica-Bold').fontSize(13.5).fillColor('#000000');
    doc.text(`${city}  ·  PIN: ${pin}`, 20, 64, { width: 248, align: 'left' });

    // Divider
    doc.lineWidth(1).moveTo(12, 88).lineTo(276, 88).stroke('#000000');

    // ── 3. AWB / DOCKET STICKER PLACEMENT SLOT (Y: 88 to 178) ──
    if (data.awbNumber && data.awbNumber.trim()) {
      doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#000000');
      doc.text(`CARRIER AWB DOCKET: #${data.awbNumber.trim()}`, 20, 94, {
        width: 248,
        align: 'center',
        characterSpacing: 0.5,
      });
    } else {
      doc.font('Helvetica-Bold').fontSize(7.5).fillColor('#000000');
      doc.text('SHREE TIRUPATI COURIER WAYBILL', 20, 94, {
        width: 248,
        align: 'center',
      });
    }

    // Dashed rectangular box for physical sticker peeling/pasting
    doc.save()
      .dash(4, { space: 3 })
      .lineWidth(1)
      .rect(22, 107, 244, 58)
      .stroke('#000000')
      .restore();

    doc.font('Helvetica-Bold').fontSize(8).fillColor('#000000');
    doc.text('AFFIX SHREE TIRUPATI COURIER AWB STICKER HERE', 24, 126, {
      width: 240,
      align: 'center',
    });

    doc.font('Helvetica').fontSize(7).fillColor('#000000');
    doc.text('(Or Docket / Consignment Barcode Slip)', 24, 140, {
      width: 240,
      align: 'center',
    });

    // Divider
    doc.lineWidth(1).moveTo(12, 174).lineTo(276, 174).stroke('#000000');

    // ── 4. DELIVER TO (CONSIGNEE) (Y: 174 to 264) ──
    doc.font('Helvetica-Bold').fontSize(7).fillColor('#000000');
    doc.text('DELIVER TO (CONSIGNEE):', 20, 180);

    doc.font('Helvetica-Bold').fontSize(10.5).fillColor('#000000');
    doc.text((data.consignee.name || 'PATRON').toUpperCase(), 20, 193, {
      width: 248,
    });

    const addrLine1 = data.consignee.address1 || '';
    const addrLine2 = [data.consignee.address2, data.consignee.city, data.consignee.state]
      .filter(Boolean)
      .join(', ');
    const fullPinStr = `${data.consignee.state || ''} - ${pin}, ${data.consignee.country || 'India'}`;

    doc.font('Helvetica').fontSize(8).fillColor('#000000');
    doc.text(addrLine1, 20, 208, { width: 248 });
    if (addrLine2) {
      doc.text(addrLine2, 20, 219, { width: 248 });
    }
    doc.text(fullPinStr, 20, 230, { width: 248 });

    doc.font('Helvetica-Bold').fontSize(9).fillColor('#000000');
    doc.text(`CONTACT: ${data.consignee.phone || 'PHONE ON FILE'}`, 20, 245, {
      width: 248,
    });

    // Divider
    doc.lineWidth(1).moveTo(12, 262).lineTo(276, 262).stroke('#000000');

    // ── 5. SHIP FROM (SHIPPER / RETURN) (Y: 262 to 326) ──
    doc.font('Helvetica-Bold').fontSize(7).fillColor('#000000');
    doc.text('SHIP FROM (RETURN IF UNDELIVERED):', 20, 268);

    doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#000000');
    doc.text(data.shipper.name, 20, 279, { width: 248 });

    doc.font('Helvetica').fontSize(7).fillColor('#000000');
    doc.text(
      `${data.shipper.address}, ${data.shipper.city}, ${data.shipper.state} - ${data.shipper.postalCode}`,
      20,
      290,
      { width: 248 }
    );

    doc.text(
      `GSTIN: ${data.shipper.gstin}  ·  Support: ${data.shipper.supportEmail}`,
      20,
      301,
      { width: 248 }
    );

    // Divider
    doc.lineWidth(1).moveTo(12, 316).lineTo(276, 316).stroke('#000000');

    // ── 6. ORDER MANIFEST & PACKING CHECKLIST (Y: 316 to 382) ──
    doc.font('Helvetica-Bold').fontSize(7).fillColor('#000000');
    doc.text(`ORDER MANIFEST: #${data.displayId}`, 20, 322);

    const weightText = `WEIGHT: ${data.weightKg || '0.95'} KG`;
    doc.font('Helvetica-Bold').fontSize(7).fillColor('#000000');
    doc.text(weightText, 170, 322, { width: 98, align: 'right' });

    doc.font('Helvetica').fontSize(7.5).fillColor('#000000');
    let itemY = 334;
    (data.items || []).slice(0, 3).forEach((item) => {
      const line = `• ${item.quantity}x ${item.title} ${item.variantTitle ? `[${item.variantTitle}]` : ''}`;
      doc.text(line, 20, itemY, { width: 248 });
      itemY += 11;
    });

    // Divider
    doc.lineWidth(1).moveTo(12, 380).lineTo(276, 380).stroke('#000000');

    // ── 7. FOOTER NOTICE & DISPATCH DATE (Y: 380 to 420) ──
    doc.font('Helvetica-Bold').fontSize(6).fillColor('#000000');
    doc.text(
      'ARCHIVAL HEAVYWEIGHT APPAREL · KEEP DRY · DO NOT BEND · SIGNATURE REQ',
      20,
      388,
      { width: 248, align: 'center', characterSpacing: 0.3 }
    );

    doc.font('Helvetica').fontSize(6).fillColor('#000000');
    doc.text(`DISPATCH DATE: ${dateStr}`, 20, 400, {
      width: 248,
      align: 'center',
    });

    doc.end();
  });
}

