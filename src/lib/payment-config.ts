export const MPESA_SEND_MONEY_NUMBER = process.env.NEXT_PUBLIC_MPESA_SEND_MONEY_NUMBER || "0717276195";

export function cleanEnvValue(value: string | undefined) {
  return value?.trim().replace(/^(['"])(.*)\1$/, "$2").trim() || "";
}

export function getDarajaBusinessShortcode() {
  return cleanEnvValue(process.env.DARAJA_SHORTCODE) || cleanEnvValue(process.env.DARAJA_TILL_NUMBER);
}

export function getDarajaPartyB(transactionType = getDarajaTransactionType()) {
  const businessShortcode = getDarajaBusinessShortcode();
  if (transactionType === "CustomerBuyGoodsOnline") {
    return cleanEnvValue(process.env.DARAJA_TILL_NUMBER) || businessShortcode;
  }
  return businessShortcode;
}

// Backward-compatible name used by diagnostics and older callers.
export function getDarajaShortcode() {
  return getDarajaBusinessShortcode();
}

export function getDarajaTransactionType() {
  const value = cleanEnvValue(process.env.DARAJA_TRANSACTION_TYPE).toLowerCase();
  if (value === "customerpaybillonline" || value === "paybill") return "CustomerPayBillOnline";
  return "CustomerBuyGoodsOnline";
}

export function getDarajaEnvironment() {
  const configured = cleanEnvValue(process.env.DARAJA_ENV).toLowerCase();
  if (configured === "sandbox") return "sandbox";
  if (configured === "production") return "production";
  // Vercel Production is intended for the live Till. Keep local/dev usage sandboxed
  // unless the developer explicitly opts into production.
  return process.env.VERCEL_ENV === "production" ? "production" : "sandbox";
}

export function sanitizePaymentError(message: string) {
  return message
    .replace(/bearer\s+[a-z0-9._-]+/gi, "Bearer [redacted]")
    .replace(/(password|secret|consumer[_ -]?key|passkey)\s*[:=]?\s*[^,;\s]+/gi, "$1 [redacted]")
    .slice(0, 500);
}
