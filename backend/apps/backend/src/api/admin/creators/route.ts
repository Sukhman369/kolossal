import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import fs from "fs/promises";
import fsSync from "fs";
import path from "path";

function resolveDataFilePath(): string {
  const candidates = [
    process.env.CREATORS_DATA_FILE,
    "/var/www/bh-web/data/creator-applications.json",
    path.resolve(process.cwd(), "../../../data/creator-applications.json"),
    path.resolve(process.cwd(), "../../data/creator-applications.json"),
    path.resolve(process.cwd(), "data/creator-applications.json"),
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (fsSync.existsSync(candidate)) {
      return candidate;
    }
  }

  // Fallback to primary expected repo location
  return path.resolve(process.cwd(), "../../../data/creator-applications.json");
}

async function getApplications(): Promise<any[]> {
  const filePath = resolveDataFilePath();
  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveApplications(data: any[]): Promise<void> {
  const filePath = resolveDataFilePath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  try {
    const applications = await getApplications();
    // Sort newest first
    const sorted = [...applications].sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    res.json({
      creators: sorted,
      count: sorted.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch creator applications" });
  }
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const body = req.body as any;
    const { applicationId, status, adminNote } = body || {};

    if (!applicationId) {
      return res.status(400).json({ error: "applicationId is required" });
    }

    const applications = await getApplications();
    const index = applications.findIndex((app) => app.applicationId === applicationId);

    if (index === -1) {
      return res.status(404).json({ error: "Creator application not found" });
    }

    if (status) {
      applications[index].status = status;
    }
    if (adminNote !== undefined) {
      applications[index].adminNote = adminNote;
    }
    applications[index].updatedAt = new Date().toISOString();

    await saveApplications(applications);

    res.json({
      success: true,
      creator: applications[index],
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update creator application" });
  }
}

export async function DELETE(req: MedusaRequest, res: MedusaResponse) {
  try {
    const { applicationId } = (req.query || {}) as { applicationId?: string };

    if (!applicationId) {
      return res.status(400).json({ error: "applicationId query param is required" });
    }

    const applications = await getApplications();
    const filtered = applications.filter((app) => app.applicationId !== applicationId);

    await saveApplications(filtered);

    res.json({ success: true, message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete creator application" });
  }
}

