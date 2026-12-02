import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, select: { status: true, orderNumber: true, totalAmount: true, scheme: { select: { id: true, status: true } }, downloads: { select: { token: true, document: { select: { title: true } } } }, payment: { select: { status: true, resultDesc: true } } } });
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json({ status: order.status, paymentStatus: order.payment?.status, paymentMessage: order.payment?.resultDesc || "", scheme: order.scheme, downloads: order.downloads, orderNumber: order.orderNumber, totalAmount: order.totalAmount });
}
