"use client";

import { useEffect, useState } from "react";
import { formatKES } from "@/lib/utils";
import { MPESA_SEND_MONEY_NUMBER } from "@/lib/payment-config";
type PaymentMethod = "STK" | "SEND_MONEY";

export function BuyNow({ documentId, price }: { documentId: string; price: number }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("STK");
  const [orderId, setOrderId] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [manualOrder, setManualOrder] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showFallback, setShowFallback] = useState(false);
  const [downloads, setDownloads] = useState<{ token: string; document: { title: string } }[]>([]);

  useEffect(() => {
    if (!orderId) return;
    const timer = window.setInterval(async () => {
      const response = await fetch(`/api/orders/${orderId}`);
      const data = await response.json().catch(() => ({}));
      if (data.status === "PAID") {
        setDownloads(data.downloads || []);
        setMessage(email ? "Payment confirmed. Your secure download email is on the way." : "Payment confirmed. Your secure download is ready below.");
        window.clearInterval(timer);
      } else if (["FAILED", "CANCELLED"].includes(data.status)) {
        setError(`Payment ${data.status.toLowerCase()}. Please try again.`);
        window.clearInterval(timer);
      }
    }, 4000);
    const fallbackTimer = window.setTimeout(() => setShowFallback(true), 30000);
    return () => { window.clearInterval(timer); window.clearTimeout(fallbackTimer); };
  }, [email, orderId]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, phone, paymentMethod, items: [{ documentId, quantity: 1 }] }),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error || data.message || "Could not start payment.");
      if (data.manualPaymentAvailable && data.orderNumber) {
        setManualOrder(data.orderNumber);
        setMessage(data.manualPaymentMessage || `Send the exact amount to ${MPESA_SEND_MONEY_NUMBER} and keep order ${data.orderNumber}.`);
      }
      return;
    }
    if (data.manualPayment) {
      setManualOrder(data.orderNumber);
      setMessage(data.message);
      return;
    }
    setOrderId(data.orderId);
    setOrderNumber(data.orderNumber || "");
    setMessage(`${data.customerMessage || "Safaricom accepted the request for processing."} Check ${phone} for the M-Pesa prompt. If it does not appear within 30 seconds, verify that this is the M-Pesa line registered for the phone and use the Send Money fallback below.`);
  }

  const finished = Boolean(orderId || manualOrder);

  return (
    <form onSubmit={submit} className="mt-6 space-y-3">
      <label className="block text-sm font-medium text-slate-700">Email <span className="font-normal text-slate-400">(optional)</span><input className="input mt-1" type="email" placeholder="Optional receipt email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <input className="input" required placeholder="M-Pesa phone e.g. 07XX XXX XXX" value={phone} onChange={(event) => setPhone(event.target.value)} />
      <fieldset className="space-y-2 rounded-xl border border-slate-200 p-3">
        <legend className="px-1 text-xs font-bold uppercase tracking-wide text-slate-500">Choose payment method</legend>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-700">
          <input type="radio" name="paymentMethod" value="STK" checked={paymentMethod === "STK"} onChange={() => setPaymentMethod("STK")} disabled={finished} />
          <span><strong>Automatic M-Pesa prompt</strong><br /><span className="text-xs text-slate-500">Receive an STK Push on your phone.</span></span>
        </label>
        <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-700">
          <input type="radio" name="paymentMethod" value="SEND_MONEY" checked={paymentMethod === "SEND_MONEY"} onChange={() => setPaymentMethod("SEND_MONEY")} disabled={finished} />
          <span><strong>Send Money</strong><br /><span className="text-xs text-slate-500">Send the exact amount to {MPESA_SEND_MONEY_NUMBER}; admin confirmation is required.</span></span>
        </label>
      </fieldset>
      {!finished && <button className="btn-primary w-full" disabled={loading}>{loading ? (paymentMethod === "STK" ? "Starting M-Pesa…" : "Creating payment order…") : paymentMethod === "STK" ? `Pay ${formatKES(price)} with M-Pesa` : `Show Send Money instructions`}</button>}
      {(manualOrder || (orderId && showFallback)) && <p className="rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-900">No prompt? Send the exact amount to <strong>{MPESA_SEND_MONEY_NUMBER}</strong> and retain your M-Pesa confirmation message. {manualOrder ? <>Order <strong>{manualOrder}</strong> is awaiting verification; the administrator will confirm it and unlock the download.</> : <>Order <strong>{orderNumber}</strong> remains pending; the administrator can verify the Send Money payment and unlock the download.</>}</p>}
      {message && !manualOrder && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {downloads.length > 0 && <div className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900"><p className="font-bold">Your secure downloads</p>{downloads.map((download) => <div key={download.token} className="mt-2"><p className="font-semibold">{download.document.title}</p><div className="mt-1 flex flex-wrap gap-3"><a className="font-semibold underline" href={`/api/downloads/${download.token}?format=pdf`}>PDF</a><a className="font-semibold underline" href={`/api/downloads/${download.token}?format=doc`}>Word</a></div></div>)}</div>}
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    </form>
  );
}
