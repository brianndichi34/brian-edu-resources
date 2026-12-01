"use client";
import { useEffect, useState } from "react";
import { formatKES } from "@/lib/utils";
export function BuyNow({ documentId, price }: { documentId: string; price: number }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orderId, setOrderId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => { if (!orderId) return; const timer = window.setInterval(async () => { const response = await fetch(`/api/orders/${orderId}`); const data = await response.json().catch(() => ({})); if (data.status === "PAID") { setMessage("Payment confirmed. Your secure download email is on the way."); window.clearInterval(timer); } else if (["FAILED", "CANCELLED"].includes(data.status)) { setError(`Payment ${data.status.toLowerCase()}. Please try again.`); window.clearInterval(timer); } }, 4000); return () => window.clearInterval(timer); }, [orderId]);
  async function submit(event: React.FormEvent) { event.preventDefault(); setLoading(true); setError(""); setMessage(""); const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, phone, items: [{ documentId, quantity: 1 }] }) }); const data = await response.json().catch(() => ({})); setLoading(false); if (!response.ok) { setError(data.error || data.message || "Could not start payment."); return; } setOrderId(data.orderId); setMessage(`STK Push sent. Approve ${formatKES(price)} on your phone, then keep this page open.`); }
  return <form onSubmit={submit} className="mt-6 space-y-3"><input className="input" type="email" required placeholder="Your email for the download" value={email} onChange={(e) => setEmail(e.target.value)} /><input className="input" required placeholder="M-Pesa phone e.g. 07XX XXX XXX" value={phone} onChange={(e) => setPhone(e.target.value)} /><button className="btn-primary w-full" disabled={loading || Boolean(orderId)}>{loading ? "Starting M-Pesa…" : orderId ? "Waiting for payment…" : `Pay ${formatKES(price)} with M-Pesa`}</button>{message && <p className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}{error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}</form>;
}
