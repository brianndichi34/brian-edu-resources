import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { refreshGeneratedMaterials } from "@/lib/cbc-generator";
export async function POST(req: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  try {
    const body = await req.json().catch(() => ({}));
    const result = await refreshGeneratedMaterials(prisma, { grades: Array.isArray(body.grades) ? body.grades : undefined, types: Array.isArray(body.types) ? body.types : undefined, price: Number.isFinite(body.price) ? Number(body.price) : undefined });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error("[admin/materials/refresh]", error);
    return NextResponse.json({ error: "Could not refresh generated materials. Apply the Prisma schema first." }, { status: 500 });
  }
}
