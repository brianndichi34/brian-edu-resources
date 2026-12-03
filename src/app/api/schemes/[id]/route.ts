import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { ensureSchemeStorage } from "@/lib/scheme-storage";

async function findScheme(id: string, token: string | null) {
  if (!token) return null;
  await ensureSchemeStorage();
  return prisma.scheme.findFirst({ where: { id, accessToken: token } });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scheme = await findScheme(id, req.nextUrl.searchParams.get("token"));
  if (!scheme) return NextResponse.json({ error: "This private scheme link is invalid." }, { status: 404 });
  return NextResponse.json({ scheme });
}

const updateSchema = z.object({ title: z.string().trim().min(3).max(160), content: z.string().min(20).max(2_000_000) });
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scheme = await findScheme(id, req.nextUrl.searchParams.get("token"));
  if (!scheme) return NextResponse.json({ error: "This private scheme link is invalid." }, { status: 404 });
  const parsed = updateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Add a valid title and scheme content." }, { status: 400 });
  const updated = await prisma.scheme.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ success: true, updatedAt: updated.updatedAt });
}
