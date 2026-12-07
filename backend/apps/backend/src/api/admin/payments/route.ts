import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";

export interface PaymentAttemptRecord {
  txnid: string;
  cartId?: string;
  customer: {
    firstName: string;
    lastName?: string;
    email: string;
    phone: string;
    address?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
  amount: number;
  currency: string;
  items: any;
  status: "initiated" | "success" | "failed" | "cancelled";
  error?: string;
  mihpayid?: string;
  bankRefNum?: string;
  gateway: "razorpay";
  createdAt: string;
  updatedAt: string;
}

function resolveDataFilePath(): string {
  const candidates = [
    process.env.PAYMENT_ATTEMPTS_DATA_FILE,
    "/var/www/bh-web/data/payment-attempts.json",
    path.resolve(process.cwd(), "../../../data/payment-attempts.json"),
    path.resolve(process.cwd(), "../../data/payment-attempts.json"),
    path.resolve(process.cwd(), "data/payment-attempts.json"),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (fsSync.existsSync(candidate)) {
      return candidate;
    }
  }

  // Fallback to primary repo data location
  return path.resolve(process.cwd(), "../../../data/payment-attempts.json");
}

async function getPaymentAttempts(): Promise<PaymentAttemptRecord[]> {
  const filePath = resolveDataFilePath();
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function savePaymentAttempts(data: PaymentAttemptRecord[]): Promise<void> {
  const filePath = resolveDataFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const attempts = await getPaymentAttempts();

    // Sort newest first
    const sorted = [...attempts].sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    const total = sorted.length;
    const successful = sorted.filter((a) => a.status === "success").length;
    const failed = sorted.filter((a) => a.status === "failed").length;
    const initiated = sorted.filter((a) => a.status === "initiated").length;

    res.json({
      attempts: sorted,
      stats: {
        total,
        successful,
        failed,
        initiated,
      },
    });
  } catch (error) {
    console.error("[Medusa Admin Payments API] Error:", error);
    res.status(500).json({ error: "Failed to fetch payment attempts" });
  }
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { txnid } = (req.query || {}) as { txnid?: string };

    if (!txnid) {
      return res.status(400).json({ error: "txnid query param is required" });
    }

    const attempts = await getPaymentAttempts();
    const filtered = attempts.filter((a) => a.txnid !== txnid);

    await savePaymentAttempts(filtered);

    res.json({ success: true, message: `Payment attempt ${txnid} removed successfully` });
  } catch (error) {
    console.error("[Medusa Admin Payments API] Error deleting attempt:", error);
    res.status(500).json({ error: "Failed to delete payment attempt" });
  }
}

