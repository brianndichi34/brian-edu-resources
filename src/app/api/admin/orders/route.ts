import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
const updateSchema = z.object({ orderId: z.string(), status: z.enum(["PAID", "CANCELLED", "REFUNDED", "FAILED"]) });
export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  const orders = await prisma.order.findMany({ include: { payment: true, items: { include: { document: { select: { title: true } } } } }, orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json({ orders });
}
export async function PATCH(req: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  const parsed = updateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  const order = await prisma.order.update({ where: { id: parsed.data.orderId }, data: { status: parsed.data.status, paidAt: parsed.data.status === "PAID" ? new Date() : undefined }, include: { payment: true } });
  if (order.payment) await prisma.payment.update({ where: { id: order.payment.id }, data: { status: parsed.data.status === "PAID" ? "COMPLETED" : parsed.data.status === "CANCELLED" ? "CANCELLED" : parsed.data.status === "FAILED" ? "FAILED" : order.payment.status } });
  return NextResponse.json({ success: true, order });
}
