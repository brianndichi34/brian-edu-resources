import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ensureResourceCatalog } from "@/lib/catalog";
import { AdminConsole } from "@/components/AdminConsole";
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/login");
  await ensureResourceCatalog(prisma);
  const [categories, grades, subjects] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    prisma.grade.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, slug: true } }),
    prisma.subject.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-600">Administrator workspace</p><h1 className="mt-2 text-3xl font-bold text-slate-900">CBC content and payments</h1><p className="mt-2 max-w-3xl text-slate-600">Refresh original CBC-aligned drafts, upload reviewed files, control visibility and price, and monitor M-Pesa orders from one place.</p></div><AdminConsole categories={categories} grades={grades} subjects={subjects} /></div>;
}
