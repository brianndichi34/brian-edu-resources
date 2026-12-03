import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let order = await prisma.order.findUnique({ where: { id }, select: { status: true, orderNumber: true, totalAmount: true, paidAt: true, scheme: { select: { id: true, status: true, paidAt: true } }, downloads: { select: { token: true, document: { select: { title: true } } } }, payment: { select: { status: true, resultDesc: true } } } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  const confirmed = order.status === "PAID" || order.payment?.status === "COMPLETED";
  if (confirmed && order.scheme && order.scheme.status !== "PAID") {
    const paidAt = order.paidAt || new Date();
    await prisma.scheme.update({ where: { id: order.scheme.id }, data: { status: "PAID", paidAt } });
    order = { ...order, scheme: { ...order.scheme, status: "PAID", paidAt } };
  }
  return NextResponse.json({ status: order.status, paymentStatus: order.payment?.status, paymentMessage: order.payment?.resultDesc || "", scheme: order.scheme, downloads: order.downloads, orderNumber: order.orderNumber, totalAmount: order.totalAmount });
}
