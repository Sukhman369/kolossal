import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { Modules, ContainerRegistrationKeys } from "@medusajs/framework/utils";

/**
 * GET /admin/orders/:id/dispatch
 * Fetches current AWB and dispatch details from order metadata
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;

  try {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
    const cleanId = id.replace(/^#/, "").replace(/^BH-MEDUSA-/, "").trim();
    const isNumeric = /^\d+$/.test(cleanId);
    const filterCondition = isNumeric ? { display_id: Number(cleanId) } : { id: cleanId };

    const { data } = await query.graph({
      entity: "order",
      fields: ["id", "display_id", "metadata"],
      filters: filterCondition as any,
    });

    if (!data || data.length === 0) {
      return res.status(404).json({ message: `Order #${id} not found.` });
    }

    const order = data[0];
    const metadata = (order.metadata as Record<string, any>) || {};

    return res.json({
      orderId: order.id,
      displayId: order.display_id,
      awbNumber: metadata.awb_number || null,
      courierId: metadata.courier_id || "tirupati",
      courierName: metadata.courier_name || "Shree Tirupati Courier",
      dispatchedAt: metadata.dispatched_at || null,
      trackingUrl: metadata.storefront_tracking_url || (metadata.awb_number ? `https://beyondhumansshop.com/track-order?awb=${metadata.awb_number}` : null),
    });
  } catch (err: any) {
    console.error("[Admin Order Dispatch GET Error]:", err);
    return res.status(500).json({ message: err.message || "Failed to fetch dispatch details." });
  }
}

/**
 * POST /admin/orders/:id/dispatch
 * Saves the entered AWB and assigns courier partner to the order
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params;
  const {
    awb_number,
    courier_id = "tirupati",
    courier_name = "Shree Tirupati Courier",
  } = (req.body as any) || {};

  if (!awb_number || typeof awb_number !== "string" || !awb_number.trim()) {
    return res.status(400).json({ message: "A valid AWB / Consignment number is required." });
  }

  const cleanAwb = awb_number.trim();

  try {
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY);
    const orderModuleService = req.scope.resolve(Modules.ORDER);

    const cleanId = id.replace(/^#/, "").replace(/^BH-MEDUSA-/, "").trim();
    const isNumeric = /^\d+$/.test(cleanId);
    const filterCondition = isNumeric ? { display_id: Number(cleanId) } : { id: cleanId };

    const { data } = await query.graph({
      entity: "order",
      fields: ["id", "display_id", "metadata"],
      filters: filterCondition as any,
    });

    if (!data || data.length === 0) {
      return res.status(404).json({ message: `Order #${id} not found.` });
    }

    const order = data[0];
    const existingMetadata = (order.metadata as Record<string, any>) || {};

    const dispatchedAt = existingMetadata.dispatched_at || new Date().toISOString();
    const storefrontTrackingUrl = `https://beyondhumansshop.com/track-order?awb=${cleanAwb}`;
    const carrierTrackingUrl = courier_id === "tirupati"
      ? `https://shreetirupaticourier.net/STCS_Tracking.aspx?AWBNo=${cleanAwb}`
      : storefrontTrackingUrl;

    const updatedMetadata = {
      ...existingMetadata,
      awb_number: cleanAwb,
      courier_id: courier_id,
      courier_name: courier_name,
      dispatched_at: dispatchedAt,
      fulfillment_status: "shipped",
      tracking_url: carrierTrackingUrl,
      storefront_tracking_url: storefrontTrackingUrl,
    };

    await orderModuleService.updateOrders(order.id, {
      metadata: updatedMetadata,
    });

    return res.json({
      success: true,
      message: `Consignment AWB #${cleanAwb} successfully linked to Order #${order.display_id || order.id}.`,
      data: {
        orderId: order.id,
        displayId: order.display_id,
        awbNumber: cleanAwb,
        courierId: courier_id,
        courierName: courier_name,
        dispatchedAt,
        trackingUrl: storefrontTrackingUrl,
      },
    });
  } catch (err: any) {
    console.error("[Admin Order Dispatch POST Error]:", err);
    return res.status(500).json({ message: err.message || "Failed to update consignment dispatch." });
  }
}

