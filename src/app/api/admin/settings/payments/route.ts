import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: ["payments_enabled", "auto_resource_price_kes"] } } });
  const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return NextResponse.json({ paymentsEnabled: settings.payments_enabled !== "false", autoResourcePrice: Number(settings.auto_resource_price_kes || process.env.AUTO_RESOURCE_PRICE_KES || 50) });
}
export async function PATCH(req: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  const body = await req.json().catch(() => ({}));
  const paymentsEnabled = body.paymentsEnabled !== false;
  const autoResourcePrice = Math.max(0, Math.round(Number(body.autoResourcePrice ?? 50)));
  await prisma.$transaction([
    prisma.siteSetting.upsert({ where: { key: "payments_enabled" }, update: { value: String(paymentsEnabled) }, create: { key: "payments_enabled", value: String(paymentsEnabled) } }),
    prisma.siteSetting.upsert({ where: { key: "auto_resource_price_kes" }, update: { value: String(autoResourcePrice) }, create: { key: "auto_resource_price_kes", value: String(autoResourcePrice) } }),
  ]);
  return NextResponse.json({ success: true, paymentsEnabled, autoResourcePrice });
}
