import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { ensureResourceCatalog } from "@/lib/catalog";
export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  await ensureResourceCatalog(prisma);
  const [categories, grades, subjects] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true } }),
    prisma.grade.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true } }),
    prisma.subject.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
  ]);
  return NextResponse.json({ categories, grades, subjects });
}
