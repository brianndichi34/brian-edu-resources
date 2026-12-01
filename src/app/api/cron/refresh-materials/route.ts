import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { refreshGeneratedMaterials } from "@/lib/cbc-generator";
export async function GET(req: NextRequest) {
  const expected = process.env.CRON_SECRET?.trim();
  const supplied = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!expected || supplied !== expected) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await refreshGeneratedMaterials(prisma);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("[cron/refresh-materials]", error);
    return NextResponse.json({ error: "Scheduled refresh failed" }, { status: 500 });
  }
}
