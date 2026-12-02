import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateDownloadToken } from "@/lib/utils";
import { sendOrderConfirmationEmail } from "@/lib/email";

/**
 * Safaricom Daraja STK Push callback.
 * Always returns 200 so Safaricom does not retry indefinitely.
 * Verifies ResultCode and only then unlocks downloads.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const callback = body?.Body?.stkCallback;

    if (!callback) {
      console.warn("[mpesa-callback] unexpected body", body);
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    const {
      CheckoutRequestID,
      ResultCode,
      ResultDesc,
      CallbackMetadata,
    } = callback;

    const payment = await prisma.payment.findFirst({
      where: { checkoutRequestId: CheckoutRequestID },
      include: {
        order: {
          include: {
            items: { include: { document: true } },
            scheme: true,
          },
        },
      },
    });

    if (!payment) {
      console.warn("[mpesa-callback] payment not found", CheckoutRequestID);
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    // Already processed
    if (payment.status === "COMPLETED") {
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
    }

    let isSuccess = String(ResultCode) === "0";

    let mpesaReceipt: string | undefined;
    let mpesaPhone: string | undefined;
    let amount: number | undefined;

    if (isSuccess && CallbackMetadata?.Item) {
      for (const item of CallbackMetadata.Item) {
        if (item.Name === "MpesaReceiptNumber") mpesaReceipt = item.Value;
        if (item.Name === "PhoneNumber") mpesaPhone = String(item.Value);
        if (item.Name === "Amount") amount = Number(item.Value);
      }
    }

    if (isSuccess && amount !== payment.amount) {
      console.error("[mpesa-callback] payment amount mismatch", {
        expected: payment.amount,
        received: amount,
        checkoutRequestId: CheckoutRequestID,
      });
      isSuccess = false;
    }

    await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: isSuccess ? "COMPLETED" : "FAILED",
          resultCode: String(ResultCode),
          resultDesc: ResultDesc,
          mpesaReceipt,
          mpesaPhone,
          rawCallback: body,
          completedAt: isSuccess ? new Date() : undefined,
        },
      });

      if (isSuccess) {
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: "PAID",
            paidAt: new Date(),
          },
        });

        if (payment.order.scheme) {
          await tx.scheme.update({
            where: { id: payment.order.scheme.id },
            data: { status: "PAID", paidAt: new Date(), phone: mpesaPhone || payment.order.phone },
          });
        }

        // Create secure download tokens
        for (const item of payment.order.items) {
          await tx.download.create({
            data: {
              orderId: payment.orderId,
              documentId: item.documentId,
              userId: payment.order.userId,
              token: generateDownloadToken(),
              expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
            },
          });

          await tx.document.update({
            where: { id: item.documentId },
            data: { downloadCount: { increment: 1 } },
          });
        }
      } else {
        await tx.order.update({
          where: { id: payment.orderId },
          data: { status: "FAILED" },
        });
      }
    });

    // Send email after successful payment
    if (isSuccess && payment.order.email) {
      const downloads = await prisma.download.findMany({
        where: { orderId: payment.orderId },
        include: { document: true },
      });

      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

      await sendOrderConfirmationEmail({
        to: payment.order.email,
        orderNumber: payment.order.orderNumber,
        totalAmount: payment.order.totalAmount,
        items: payment.order.items.map((i) => ({
          title: i.document.title,
          price: i.price,
        })),
        downloadLinks: downloads.map((d) => ({
          title: d.document.title,
          url: `${siteUrl}/api/downloads/${d.token}`,
        })),
      });
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  } catch (error) {
    console.error("[mpesa-callback] error", error);
    // Still acknowledge so Safaricom does not keep retrying
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }
}
