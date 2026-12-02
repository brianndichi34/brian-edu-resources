import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { response } = await requireAdmin();
  if (response) return response;
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { payment: true, scheme: true, items: { include: { document: true } } } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const esc = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
  const itemRows = order.items.map((item) => `<tr><td>${esc(item.document.title)}</td><td>${item.quantity}</td><td>KES ${item.price.toLocaleString("en-KE")}</td></tr>`).join("");
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Payment receipt ${esc(order.orderNumber)}</title><style>body{font-family:Arial,sans-serif;max-width:760px;margin:40px auto;color:#102a56}h1{color:#1476d4}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #dbe4ef;padding:10px;text-align:left}th{background:#eff7ff}.meta{background:#f7fbff;border:1px solid #dbe4ef;padding:16px;line-height:1.8}.print{padding:10px 16px;background:#1476d4;color:white;border:0;border-radius:6px}@media print{.print{display:none}}</style></head><body><button class="print" onclick="window.print()">Print / Save PDF</button><h1>BRIAN TECH EDUCATION</h1><p><strong>BRIAN EDU RESOURCES payment receipt</strong></p><div class="meta"><strong>Order:</strong> ${esc(order.orderNumber)}<br><strong>Phone:</strong> ${esc(order.phone)}<br><strong>Email:</strong> ${esc(order.email || "Not supplied")}<br><strong>Status:</strong> ${esc(order.status)}<br><strong>Created:</strong> ${order.createdAt.toISOString()}<br><strong>Paid:</strong> ${order.paidAt?.toISOString() || "Not paid"}<br><strong>M-Pesa receipt:</strong> ${esc(order.payment?.mpesaReceipt || "Pending / manual confirmation")}<br><strong>Checkout request:</strong> ${esc(order.payment?.checkoutRequestId || "Not available")}</div><table><thead><tr><th>Resource</th><th>Qty</th><th>Amount</th></tr></thead><tbody>${itemRows || `<tr><td>CBC Scheme: ${esc(order.scheme?.title || "Scheme order")}</td><td>1</td><td>KES ${order.totalAmount.toLocaleString("en-KE")}</td></tr>`}</tbody></table><h2>Total: KES ${order.totalAmount.toLocaleString("en-KE")}</h2></body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Content-Disposition": `inline; filename="receipt-${order.orderNumber}.html"`, "Cache-Control": "private, no-store" } });
}
