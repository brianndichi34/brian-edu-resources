/**
 * Safaricom Daraja API helpers for STK Push.
 * Supports both Paybill and Till (Buy Goods).
 * Controlled by DARAJA_TRANSACTION_TYPE env:
 *   - "CustomerPayBillOnline"  → Paybill
 *   - "CustomerBuyGoodsOnline" → Till / Buy Goods
 */

import { getDarajaEnvironment, getDarajaShortcode, getDarajaTransactionType } from "@/lib/payment-config";

const DARAJA_BASE =
  getDarajaEnvironment() === "production"
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

async function getAccessToken(): Promise<string> {
  const key = process.env.DARAJA_CONSUMER_KEY;
  const secret = process.env.DARAJA_CONSUMER_SECRET;
  if (!key || !secret) {
    throw new Error("Daraja credentials not configured");
  }

  const auth = Buffer.from(`${key}:${secret}`).toString("base64");
  const res = await fetch(
    `${DARAJA_BASE}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: { Authorization: `Basic ${auth}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to get Daraja token: ${text}`);
  }

  const data = await res.json();
  return data.access_token as string;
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

export async function initiateStkPush(
  params: StkPushParams
): Promise<StkPushResult> {
  const shortcode = getDarajaShortcode();
  const passkey = process.env.DARAJA_PASSKEY;
  const callbackUrl = process.env.DARAJA_CALLBACK_URL;

  // Support both Paybill and Till
  // Default to Till (Buy Goods) as requested. Change via env if needed.
  const transactionType = getDarajaTransactionType();

  if (!shortcode || !passkey || !callbackUrl) {
    throw new Error("Daraja STK configuration incomplete");
  }

  // Normalize phone to 2547...
  let phone = params.phone.replace(/\s+/g, "").replace(/^\+/, "");
  if (phone.startsWith("0")) phone = "254" + phone.slice(1);
  if (!phone.startsWith("254")) phone = "254" + phone;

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
    PartyB: shortcode, // Till number or Paybill number
    PhoneNumber: phone,
    CallBackURL: callbackUrl,
    AccountReference: params.accountReference.slice(0, 12),
    TransactionDesc: params.transactionDesc.slice(0, 13),
  };

  const res = await fetch(
    `${DARAJA_BASE}/mpesa/stkpush/v1/processrequest`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  const data = await res.json();

  if (!res.ok || data.ResponseCode !== "0") {
    throw new Error(
      data.errorMessage || data.ResponseDescription || "STK Push failed"
    );
  }

  return data as StkPushResult;
}

export async function queryStkStatus(checkoutRequestId: string) {
  const shortcode = getDarajaShortcode();
  const passkey = process.env.DARAJA_PASSKEY!;
  const token = await getAccessToken();
  const timestamp = getTimestamp();
  const password = generatePassword(shortcode, passkey, timestamp);

  const res = await fetch(
    `${DARAJA_BASE}/mpesa/stkpushquery/v1/query`,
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
