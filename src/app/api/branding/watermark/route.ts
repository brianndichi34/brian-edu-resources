import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

const DEFAULTS = { enabled: true, opacity: 0.045, size: 460 };

function normalize(value: unknown) {
  const input = value && typeof value === "object" ? value as Record<string, unknown> : {};
  const opacity = Number(input.opacity);
  const size = Number(input.size);
  return {
    enabled: input.enabled !== false,
    opacity: Number.isFinite(opacity) ? Math.min(0.12, Math.max(0.01, opacity)) : DEFAULTS.opacity,
    size: Number.isFinite(size) ? Math.min(900, Math.max(180, size)) : DEFAULTS.size,
  };
}

async function readSettings() {
  const row = await prisma.siteSetting.findUnique({ where: { key: "brand_watermark" } });
  if (!row) return DEFAULTS;
  try { return normalize(JSON.parse(row.value)); } catch { return DEFAULTS; }
}

export async function GET() {
  try {
    return NextResponse.json(await readSettings(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json(DEFAULTS, { headers: { "Cache-Control": "no-store" } });
  }
}

export async function PATCH(request: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid watermark settings." }, { status: 400 });
  const settings = normalize(body);
  await prisma.siteSetting.upsert({
    where: { key: "brand_watermark" },
    update: { value: JSON.stringify(settings) },
    create: { key: "brand_watermark", value: JSON.stringify(settings) },
  });
  return NextResponse.json({ success: true, settings });
}
