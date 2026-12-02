import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import { initiateStkPush } from "@/lib/mpesa";
import { auth } from "@/lib/auth";
import { MPESA_SEND_MONEY_NUMBER, sanitizePaymentError } from "@/lib/payment-config";

const createOrderSchema = z.object({
  email: z.union([z.string().email(), z.literal("")]).optional(),
  phone: z.string().min(9).max(15),
  paymentMethod: z.enum(["STK", "SEND_MONEY"]).default("STK"),
  schemeId: z.string().optional(),
  items: z
    .array(
      z.object({
        documentId: z.string(),
        quantity: z.number().int().min(1).default(1),
      })
    )
    .default([]),
}).refine((value) => Boolean(value.schemeId) || value.items.length > 0, { message: "Choose a resource or create a scheme first." });

export async function POST(req: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "Payments are not configured yet. The portal administrator must add DATABASE_URL and Daraja credentials." }, { status: 503 });
    }
    const session = await auth();
    const paymentSetting = await prisma.siteSetting.findUnique({ where: { key: "payments_enabled" } });
    if (paymentSetting?.value === "false") {
      return NextResponse.json({ error: "Online payments are temporarily paused by the administrator. Please try again later." }, { status: 503 });
    }
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { email, phone, items, paymentMethod, schemeId } = parsed.data;
    const scheme = schemeId ? await prisma.scheme.findUnique({ where: { id: schemeId } }) : null;
    if (schemeId && (!scheme || scheme.status === "PAID")) {
      return NextResponse.json({ error: "This scheme is unavailable or already paid for." }, { status: 400 });
    }

    // Fetch documents and calculate total
    const documentIds = items.map((i) => i.documentId);
    const documents = scheme ? [] : await prisma.document.findMany({ where: { id: { in: documentIds }, isActive: true } });

    if (!scheme && documents.length !== documentIds.length) {
      return NextResponse.json(
        { error: "One or more documents not found or inactive" },
        { status: 400 }
      );
    }

    const priceMap = new Map(documents.map((d) => [d.id, d.price]));
    let totalAmount = scheme?.price || 0;
    const orderItemsData = items.map((item) => {
      const price = priceMap.get(item.documentId)!;
      totalAmount += price * item.quantity;
      return {
        documentId: item.documentId,
        price,
        quantity: item.quantity,
      };
    });

    const orderNumber = generateOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        user: session?.user?.id ? { connect: { id: session.user.id } } : undefined,
        email: email ? email.toLowerCase() : null,
        phone,
        totalAmount,
        status: "PENDING",
        scheme: scheme ? { connect: { id: scheme.id } } : undefined,
        items: {
          create: orderItemsData,
        },
        payment: {
          create: {
            amount: totalAmount,
            status: "PENDING",
            method: paymentMethod === "SEND_MONEY" ? "MPESA_SEND_MONEY" : "MPESA_STK",
            mpesaPhone: phone,
          },
        },
      },
      include: { payment: true },
    });

    if (paymentMethod === "SEND_MONEY") {
      return NextResponse.json({
        success: true,
        manualPayment: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentNumber: MPESA_SEND_MONEY_NUMBER,
        amount: totalAmount,
        message: `Send KES ${totalAmount} to ${MPESA_SEND_MONEY_NUMBER}. The administrator will confirm the order after verifying the payment.`,
      });
    }

    // Initiate automatic STK Push
    try {
      const stk = await initiateStkPush({
        phone,
        amount: totalAmount,
        accountReference: orderNumber,
        transactionDesc: "BrianEduDocs",
      });

      await prisma.payment.update({
        where: { id: order.payment!.id },
        data: {
          checkoutRequestId: stk.CheckoutRequestID,
          merchantRequestId: stk.MerchantRequestID,
        },
      });
      await prisma.siteSetting.upsert({ where: { key: "mpesa_last_error" }, update: { value: "" }, create: { key: "mpesa_last_error", value: "" } });

      return NextResponse.json({
        success: true,
        orderId: order.id,
        orderNumber: order.orderNumber,
        checkoutRequestId: stk.CheckoutRequestID,
        customerMessage: stk.CustomerMessage,
      });
    } catch (stkError: unknown) {
      console.error("[orders] STK failed", stkError);
      const message = stkError instanceof Error ? stkError.message : "Please try again";
      const safeMessage = sanitizePaymentError(message);
      await prisma.payment.update({
        where: { id: order.payment!.id },
        data: { status: "PENDING", resultDesc: safeMessage },
      });
      await prisma.$transaction([
        prisma.siteSetting.upsert({ where: { key: "mpesa_last_error" }, update: { value: safeMessage }, create: { key: "mpesa_last_error", value: safeMessage } }),
        prisma.siteSetting.upsert({ where: { key: "mpesa_last_error_at" }, update: { value: new Date().toISOString() }, create: { key: "mpesa_last_error_at", value: new Date().toISOString() } }),
      ]);

      return NextResponse.json(
        {
          error: "Automatic M-Pesa prompt could not be started.",
          message: safeMessage,
          manualPaymentAvailable: true,
          orderId: order.id,
          orderNumber: order.orderNumber,
          paymentNumber: MPESA_SEND_MONEY_NUMBER,
          manualPaymentMessage: `You can send KES ${totalAmount} to ${MPESA_SEND_MONEY_NUMBER} instead. Keep order ${order.orderNumber}; an administrator will verify it and unlock the download.`,
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("[api/orders]", error);
    const message = sanitizePaymentError(error instanceof Error ? error.message : "Unexpected payment service error");
    if (process.env.DATABASE_URL) {
      await prisma.$transaction([
        prisma.siteSetting.upsert({ where: { key: "mpesa_last_error" }, update: { value: message }, create: { key: "mpesa_last_error", value: message } }),
        prisma.siteSetting.upsert({ where: { key: "mpesa_last_error_at" }, update: { value: new Date().toISOString() }, create: { key: "mpesa_last_error_at", value: new Date().toISOString() } }),
      ]).catch((loggingError) => console.error("[api/orders] could not persist payment error", loggingError));
    }
    return NextResponse.json(
      { error: "Payment could not be started.", message },
      { status: 500 }
    );
  }
}
