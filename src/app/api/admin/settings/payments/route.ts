import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { cleanEnvValue, getDarajaEnvironment, getDarajaShortcode, getDarajaTransactionType, MPESA_SEND_MONEY_NUMBER } from "@/lib/payment-config";
import { DARAJA_ENDPOINTS } from "@/lib/mpesa";
export async function GET() {
  const { response } = await requireAdmin();
  if (response) return response;
  const rows = await prisma.siteSetting.findMany({ where: { key: { in: ["payments_enabled", "auto_resource_price_kes", "mpesa_last_error", "mpesa_last_error_at"] } } });
  const settings = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  const callbackUrl = cleanEnvValue(process.env.DARAJA_CALLBACK_URL);
  return NextResponse.json({
    paymentsEnabled: settings.payments_enabled !== "false",
    autoResourcePrice: Number(settings.auto_resource_price_kes || process.env.AUTO_RESOURCE_PRICE_KES || 50),
    daraja: {
      environment: getDarajaEnvironment(),
      transactionType: getDarajaTransactionType(),
      shortcodeConfigured: Boolean(getDarajaShortcode()),
      tillConfigured: Boolean(cleanEnvValue(process.env.DARAJA_TILL_NUMBER)),
      consumerKeyConfigured: Boolean(cleanEnvValue(process.env.DARAJA_CONSUMER_KEY)),
      consumerSecretConfigured: Boolean(cleanEnvValue(process.env.DARAJA_CONSUMER_SECRET)),
      passkeyConfigured: Boolean(cleanEnvValue(process.env.DARAJA_PASSKEY)),
      callbackConfigured: Boolean(callbackUrl),
      callbackIsHttps: callbackUrl.startsWith("https://"),
      sendMoneyNumber: MPESA_SEND_MONEY_NUMBER,
      oauthEndpoint: DARAJA_ENDPOINTS.oauth,
      stkPushEndpoint: DARAJA_ENDPOINTS.stkPush,
      stkQueryEndpoint: DARAJA_ENDPOINTS.stkQuery,
    },
    lastPaymentError: settings.mpesa_last_error || "",
    lastPaymentErrorAt: settings.mpesa_last_error_at || null,
  });
}
export async function PATCH(req: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  const body = await req.json().catch(() => ({}));
  const paymentsEnabled = body.paymentsEnabled !== false;
  const autoResourcePrice = Math.max(0, Math.round(Number(body.autoResourcePrice ?? 50)));
  await prisma.$transaction([
    prisma.siteSetting.upsert({ where: { key: "payments_enabled" }, update: { value: String(paymentsEnabled) }, create: { key: "payments_enabled", value: String(paymentsEnabled) } }),
    prisma.siteSetting.upsert({ where: { key: "auto_resource_price_kes" }, update: { value: String(autoResourcePrice) }, create: { key: "auto_resource_price_kes", value: String(autoResourcePrice) } }),
  ]);
  return NextResponse.json({ success: true, paymentsEnabled, autoResourcePrice });
}
