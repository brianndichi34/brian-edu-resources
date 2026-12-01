export const MPESA_SEND_MONEY_NUMBER = process.env.NEXT_PUBLIC_MPESA_SEND_MONEY_NUMBER || "0717276195";

export function cleanEnvValue(value: string | undefined) {
  return value?.trim().replace(/^(['"])(.*)\1$/, "$2").trim() || "";
}

export function getDarajaShortcode() {
  return cleanEnvValue(process.env.DARAJA_TILL_NUMBER) || cleanEnvValue(process.env.DARAJA_SHORTCODE);
}

export function getDarajaTransactionType() {
  const value = cleanEnvValue(process.env.DARAJA_TRANSACTION_TYPE).toLowerCase();
  if (value === "customerpaybillonline" || value === "paybill") return "CustomerPayBillOnline";
  return "CustomerBuyGoodsOnline";
}

export function getDarajaEnvironment() {
  return cleanEnvValue(process.env.DARAJA_ENV).toLowerCase() === "production" ? "production" : "sandbox";
}

export function sanitizePaymentError(message: string) {
  return message
    .replace(/bearer\s+[a-z0-9._-]+/gi, "Bearer [redacted]")
    .replace(/(password|secret|consumer[_ -]?key|passkey)\s*[:=]?\s*[^,;\s]+/gi, "$1 [redacted]")
    .slice(0, 500);
}
