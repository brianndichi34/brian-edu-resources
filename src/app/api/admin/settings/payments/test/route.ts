import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { testDarajaConnection } from "@/lib/mpesa";
import { sanitizePaymentError } from "@/lib/payment-config";
import prisma from "@/lib/prisma";

export async function POST() {
  const { response } = await requireAdmin();
  if (response) return response;

  try {
    const result = await testDarajaConnection();
    await prisma.siteSetting.upsert({ where: { key: "mpesa_last_error" }, update: { value: "" }, create: { key: "mpesa_last_error", value: "" } });
    return NextResponse.json({ success: true, ...result, message: "Daraja OAuth connection succeeded. Automatic STK can now proceed to the payment request." });
  } catch (error) {
    const message = sanitizePaymentError(error instanceof Error ? error.message : "Daraja connection failed");
    await prisma.$transaction([
      prisma.siteSetting.upsert({ where: { key: "mpesa_last_error" }, update: { value: message }, create: { key: "mpesa_last_error", value: message } }),
      prisma.siteSetting.upsert({ where: { key: "mpesa_last_error_at" }, update: { value: new Date().toISOString() }, create: { key: "mpesa_last_error_at", value: new Date().toISOString() } }),
    ]).catch((loggingError) => console.error("[admin/payment-test] could not persist error", loggingError));
    return NextResponse.json({ error: "Daraja OAuth connection failed.", message }, { status: 502 });
  }
}
