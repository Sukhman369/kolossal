import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";

export interface EarlySubscriber {
  name?: string;
  email: string;
  phone?: string;
  vipCode: string;
  queueNumber: number;
  timestamp: string;
  note?: string;
}

function resolveDataFilePath(): string {
  const candidates = [
    process.env.SUBSCRIBERS_DATA_FILE,
    "/var/www/bh-web/data/subscribers.json",
    path.resolve(process.cwd(), "../../../data/subscribers.json"),
    path.resolve(process.cwd(), "../../data/subscribers.json"),
    path.resolve(process.cwd(), "data/subscribers.json"),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (fsSync.existsSync(candidate)) {
      return candidate;
    }
  }

  // Fallback to primary repo data location
  return path.resolve(process.cwd(), "../../../data/subscribers.json");
}

async function getSubscribers(): Promise<EarlySubscriber[]> {
  const filePath = resolveDataFilePath();
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveSubscribers(data: EarlySubscriber[]): Promise<void> {
  const filePath = resolveDataFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const subscribers = await getSubscribers();
    // Sort newest first
    const sorted = [...subscribers].sort((a, b) => {
      const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return dateB - dateA;
    });

    res.json({
      subscribers: sorted,
      count: sorted.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch early subscribers list" });
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const body = req.body as any;
    const { email, note, vipCode } = body || {};

    if (!email && !vipCode) {
      return res.status(400).json({ error: "email or vipCode is required" });
    }

    const subscribers = await getSubscribers();
    const index = subscribers.findIndex(
      (s) => (vipCode && s.vipCode === vipCode) || (email && s.email.toLowerCase() === email.toLowerCase())
    );

    if (index === -1) {
      return res.status(404).json({ error: "Subscriber not found" });
    }

    if (note !== undefined) {
      subscribers[index].note = note;
    }

    await saveSubscribers(subscribers);

    res.json({
      success: true,
      subscriber: subscribers[index],
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update subscriber record" });
  }
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { vipCode, email } = (req.query || {}) as { vipCode?: string; email?: string };

    if (!vipCode && !email) {
      return res.status(400).json({ error: "vipCode or email query param is required" });
    }

    const subscribers = await getSubscribers();
    const filtered = subscribers.filter(
      (s) => (vipCode ? s.vipCode !== vipCode : s.email.toLowerCase() !== email?.toLowerCase())
    );

    await saveSubscribers(filtered);

    res.json({ success: true, message: "Subscriber removed successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete subscriber" });
  }
}

