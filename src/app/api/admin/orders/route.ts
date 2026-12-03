import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { generateDownloadToken } from "@/lib/utils";
import { sendOrderConfirmationEmail } from "@/lib/email";
const updateSchema = z.object({ orderId: z.string(), status: z.enum(["PAID", "CANCELLED", "REFUNDED", "FAILED"]) });
export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  const orders = await prisma.order.findMany({ include: { payment: true, downloads: { select: { token: true, downloadCount: true, lastDownloadedAt: true, document: { select: { title: true } } } }, items: { include: { document: { select: { title: true } } } } }, orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json({ orders });
}
export async function PATCH(req: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  const parsed = updateSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
  const existing = await prisma.order.findUnique({ where: { id: parsed.data.orderId }, include: { payment: true, scheme: true, items: { include: { document: true } } } });
  if (!existing) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const wasPaid = existing.status === "PAID";
  const order = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.update({ where: { id: parsed.data.orderId }, data: { status: parsed.data.status, paidAt: parsed.data.status === "PAID" ? new Date() : undefined }, include: { payment: true } });
    if (updated.payment) await tx.payment.update({ where: { id: updated.payment.id }, data: { status: parsed.data.status === "PAID" ? "COMPLETED" : parsed.data.status === "CANCELLED" ? "CANCELLED" : parsed.data.status === "FAILED" ? "FAILED" : updated.payment.status } });
    if (parsed.data.status === "PAID" && !wasPaid) {
      if (existing.scheme) await tx.scheme.update({ where: { id: existing.scheme.id }, data: { status: "PAID", paidAt: new Date() } });
      for (const item of existing.items) {
        const priorDownload = await tx.download.findFirst({ where: { orderId: existing.id, documentId: item.documentId } });
        if (!priorDownload) {
          await tx.download.create({ data: { orderId: existing.id, documentId: item.documentId, userId: existing.userId, token: generateDownloadToken(), expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) } });
          await tx.document.update({ where: { id: item.documentId }, data: { downloadCount: { increment: 1 } } });
        }
      }
    }
    return updated;
  });
  if (parsed.data.status === "PAID" && !wasPaid && existing.email) {
    const downloads = await prisma.download.findMany({ where: { orderId: existing.id }, include: { document: true } });
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    try {
      await sendOrderConfirmationEmail({ to: existing.email, orderNumber: existing.orderNumber, totalAmount: existing.totalAmount, items: existing.items.map((item) => ({ title: item.document.title, price: item.price })), downloadLinks: downloads.map((download) => ({ title: download.document.title, url: `${siteUrl}/api/downloads/${download.token}` })) });
    } catch (emailError) {
      console.error("[admin/orders] confirmation email failed after payment confirmation", emailError);
    }
  }
  return NextResponse.json({ success: true, order });
}
