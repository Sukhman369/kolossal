import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { ContainerRegistrationKeys } from "@medusajs/framework/utils";
import {
  generateShippingLabelPdfBuffer,
  getSampleShippingLabelData,
  ShippingLabelData,
} from "../../../../../utils/shipping-label-generator";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;

  try {
    // Check if test or sample preview requested
    if (id === "sample" || id === "preview" || id === "test") {
      const sampleData = getSampleShippingLabelData();
      const pdfBuffer = await generateShippingLabelPdfBuffer(sampleData);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `inline; filename="BeyondHumans-SampleShippingLabel-4x6.pdf"`
      );
      res.setHeader("Content-Length", pdfBuffer.length);
      return res.end(pdfBuffer);
    }

    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
    const cleanId = id.replace(/^#/, "").replace(/^BH-MEDUSA-/, "").trim();
    const isNumeric = /^\d+$/.test(cleanId);
    const filterCondition = isNumeric ? { display_id: Number(cleanId) } : { id: cleanId };

    const { data } = await query.graph({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "created_at",
        "currency_code",
        "status",
        "items.*",
        "customer.*",
        "shipping_address.*",
        "metadata",
      ],
      filters: filterCondition as any,
    });

    if (!data || data.length === 0) {
      return res.status(404).json({ message: `Order #${id} not found.` });
    }

    const order = data[0] as Record<string, any>;
    const metadata = (order.metadata as Record<string, any>) || {};
    const shipAddr = order.shipping_address || {};

    const labelData: ShippingLabelData = {
      id: order.id,
      displayId: order.display_id ? `BH-ORD-${order.display_id}` : order.id,
      awbNumber: metadata.awb_number || undefined,
      courierName: metadata.courier_name || "SHREE TIRUPATI COURIER",
      dispatchDate: metadata.dispatched_at || order.created_at || new Date(),
      weightKg: metadata.weight_kg || "0.95",
      consignee: {
        name: [shipAddr.first_name, shipAddr.last_name].filter(Boolean).join(" ") || "PATRON",
        phone: shipAddr.phone || order.customer?.phone || "+91 98888 12345",
        address1: shipAddr.address_1 || "ADDRESS ON FILE",
        address2: shipAddr.address_2 || undefined,
        city: shipAddr.city || "CHANDIGARH",
        state: shipAddr.province || "CHANDIGARH",
        postalCode: shipAddr.postal_code || "160017",
        country: shipAddr.country_code ? shipAddr.country_code.toUpperCase() : "INDIA",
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
      items: (order.items || []).map((it: any) => ({
        title: it.title || it.product_title || "Apparel Item",
        variantTitle: it.variant_title || it.variant?.title,
        quantity: Number(it.quantity || 1),
      })),
    };

    const pdfBuffer = await generateShippingLabelPdfBuffer(labelData);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="BeyondHumans-ShippingLabel-${order.display_id || order.id}-4x6.pdf"`
    );
    res.setHeader("Content-Length", pdfBuffer.length);
    return res.end(pdfBuffer);
  } catch (err: any) {
    console.error("[Admin Order Shipping Label Error]:", err);
    return res.status(500).json({ message: err.message || "Failed to generate shipping label." });
  }
}

