/**
 * Safaricom Daraja API helpers for STK Push.
 * Supports both Paybill and Till (Buy Goods).
 * Controlled by DARAJA_TRANSACTION_TYPE env:
 *   - "CustomerPayBillOnline"  → Paybill
 *   - "CustomerBuyGoodsOnline" → Till / Buy Goods
 */

import { cleanEnvValue, getDarajaBusinessShortcode, getDarajaEnvironment, getDarajaPartyB, getDarajaTransactionType, sanitizePaymentError } from "@/lib/payment-config";

const DARAJA_BASE =
  getDarajaEnvironment() === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";
export const DARAJA_ENDPOINTS = {
  oauth: `${DARAJA_BASE}/oauth/v1/generate`,
  stkPush: `${DARAJA_BASE}/mpesa/stkpush/v1/processrequest`,
  stkQuery: `${DARAJA_BASE}/mpesa/stkpushquery/v1/query`,
} as const;

async function getAccessToken(): Promise<string> {
  const key = cleanEnvValue(process.env.DARAJA_CONSUMER_KEY);
  const secret = cleanEnvValue(process.env.DARAJA_CONSUMER_SECRET);
  if (!key || !secret) {
    throw new Error("Daraja credentials not configured");
  }

  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(
    `${DARAJA_ENDPOINTS.oauth}?grant_type=client_credentials`,
    {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const text = await res.text();
    const detail = res.status === 400
      ? "Daraja rejected the consumer key/secret. Re-copy both values from the same Daraja app and environment; do not include surrounding quotes."
      : text || res.statusText;
    throw new Error(sanitizePaymentError(`Daraja token request failed (${res.status}): ${detail}`));
  }

  const data = await res.json().catch(() => null);
  if (!data?.access_token) throw new Error("Daraja token response did not contain an access token");
  return data.access_token as string;
}

export async function testDarajaConnection() {
  await getAccessToken();
  return { ok: true, environment: getDarajaEnvironment() };
}

function generatePassword(shortcode: string, passkey: string, timestamp: string) {
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");
}

function getTimestamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const h = String(now.getHours()).padStart(2, "0");
  const min = String(now.getMinutes()).padStart(2, "0");
  const s = String(now.getSeconds()).padStart(2, "0");
  return `${y}${m}${d}${h}${min}${s}`;
}

export interface StkPushParams {
  phone: string; // 2547XXXXXXXX
  amount: number; // whole KES
  accountReference: string;
  transactionDesc: string;
}

export interface StkPushResult {
  MerchantRequestID: string;
  CheckoutRequestID: string;
  ResponseCode: string;
  ResponseDescription: string;
  CustomerMessage: string;
}

function describeStkFailure(data: Record<string, unknown> | null, status: number) {
  const responseCode = data?.ResponseCode ? `ResponseCode ${data.ResponseCode}` : `HTTP ${status}`;
  const detail = data?.errorMessage || data?.ResponseDescription || data?.CustomerMessage || "Safaricom did not accept the STK request";
  return sanitizePaymentError(`Daraja STK request failed (${responseCode}): ${detail}`);
}

export async function initiateStkPush(
  params: StkPushParams
): Promise<StkPushResult> {
  const shortcode = getDarajaBusinessShortcode();
  const passkey = cleanEnvValue(process.env.DARAJA_PASSKEY);
  const callbackUrl = cleanEnvValue(process.env.DARAJA_CALLBACK_URL);

  // Support both Paybill and Till
  // Default to Till (Buy Goods) as requested. Change via env if needed.
  const transactionType = getDarajaTransactionType();
  const partyB = getDarajaPartyB(transactionType);

  if (!shortcode || !partyB || !passkey || !callbackUrl) {
    throw new Error("Daraja STK configuration incomplete");
  }
  if (getDarajaEnvironment() === "production" && !callbackUrl.startsWith("https://")) {
    throw new Error("DARAJA_CALLBACK_URL must use public HTTPS in production");
  }
  if (!Number.isFinite(params.amount) || params.amount < 1) {
    throw new Error("Payment amount must be at least KES 1");
  }

  // Normalize phone to 2547...
  let phone = params.phone.replace(/\s+/g, "").replace(/^\+/, "");
  if (phone.startsWith("0")) phone = "254" + phone.slice(1);
  if (!phone.startsWith("254")) phone = "254" + phone;
  if (!/^254[17]\d{8}$/.test(phone)) {
    throw new Error("Enter a valid Kenyan M-Pesa phone number, for example 0712345678");
  }

  const token = await getAccessToken();
  const timestamp = getTimestamp();
  const password = generatePassword(shortcode, passkey, timestamp);

  const body = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: transactionType, // CustomerBuyGoodsOnline = Till | CustomerPayBillOnline = Paybill
    Amount: Math.round(params.amount),
    PartyA: phone,
    PartyB: partyB,
    PhoneNumber: phone,
    CallBackURL: callbackUrl,
    AccountReference: params.accountReference.slice(0, 12),
    TransactionDesc: params.transactionDesc.slice(0, 13),
  };

  console.info("[mpesa] initiating STK push", {
    environment: getDarajaEnvironment(),
    transactionType,
    shortcodeSuffix: shortcode.slice(-3),
    partyBSuffix: partyB.slice(-3),
    phoneSuffix: phone.slice(-4),
    amount: body.Amount,
  });

  const res = await fetch(
    DARAJA_ENDPOINTS.stkPush,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30000),
    }
  );

  const data = await res.json().catch(() => null);

  if (!res.ok || !data || data.ResponseCode !== "0" || !data.CheckoutRequestID || !data.MerchantRequestID) {
    throw new Error(describeStkFailure(data, res.status));
  }

  return data as StkPushResult;
}

export async function queryStkStatus(checkoutRequestId: string) {
  const shortcode = getDarajaBusinessShortcode();
  const passkey = cleanEnvValue(process.env.DARAJA_PASSKEY);
  const token = await getAccessToken();
  const timestamp = getTimestamp();
  const password = generatePassword(shortcode, passkey, timestamp);

  const res = await fetch(
    DARAJA_ENDPOINTS.stkQuery,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      }),
    }
  );

  return res.json();
}
