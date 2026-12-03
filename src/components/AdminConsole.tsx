"use client";

import { useEffect, useState } from "react";
import { GENERATED_GRADES } from "@/lib/cbc-catalog";
import Link from "next/link";

type Option = { id: string; name: string; slug?: string };
type Order = { id: string; orderNumber: string; email: string | null; phone: string; totalAmount: number; status: string; createdAt: string; paidAt: string | null; payment: { status: string; mpesaReceipt: string | null; checkoutRequestId: string | null; resultDesc: string | null } | null; items: { document: { title: string } }[]; downloads?: { token: string; downloadCount: number; lastDownloadedAt: string | null; document: { title: string } }[] };
type GeneratedMaterial = { id: string; title: string; slug: string; price: number; isActive: boolean; lastRefreshedAt: string | null; grade: { name: string }; subject: { name: string } | null; category: { name: string } };
type DarajaDiagnostics = { environment: string; transactionType: string; shortcodeConfigured: boolean; tillConfigured: boolean; consumerKeyConfigured: boolean; consumerSecretConfigured: boolean; passkeyConfigured: boolean; callbackConfigured: boolean; callbackIsHttps: boolean; sendMoneyNumber: string; oauthEndpoint: string; stkPushEndpoint: string; stkQueryEndpoint: string };

const generatedGradeLabels: Record<string, string> = {
  "grade-7": "Grade 7",
  "grade-8": "Grade 8",
  "grade-9": "Grade 9",
};

export function AdminConsole({ categories, grades, subjects, generatedMaterials }: { categories: Option[]; grades: Option[]; subjects: Option[]; generatedMaterials: GeneratedMaterial[] }) {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentsEnabled, setPaymentsEnabled] = useState(true);
  const [autoPrice, setAutoPrice] = useState("50");
  const [selectedGrades, setSelectedGrades] = useState<string[]>([...GENERATED_GRADES]);
  const [daraja, setDaraja] = useState<DarajaDiagnostics | null>(null);
  const [lastPaymentError, setLastPaymentError] = useState("");
  const [lastPaymentErrorAt, setLastPaymentErrorAt] = useState<string | null>(null);
  const [testingPayment, setTestingPayment] = useState(false);
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.045);
  const [watermarkSize, setWatermarkSize] = useState(460);
  const [savingWatermark, setSavingWatermark] = useState(false);

  async function load() {
    const [ordersResponse, settingsResponse, brandingResponse] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/settings/payments"),
      fetch("/api/admin/settings/branding", { cache: "no-store" }),
    ]);
    const ordersData = await ordersResponse.json().catch(() => ({}));
    const settings = await settingsResponse.json().catch(() => ({}));
    const branding = await brandingResponse.json().catch(() => ({}));
    setWatermarkEnabled(branding.enabled !== false);
    setWatermarkOpacity(Number(branding.opacity ?? 0.045));
    setWatermarkSize(Number(branding.size ?? 460));
    setOrders(ordersData.orders || []);
    setPaymentsEnabled(settings.paymentsEnabled !== false);
    setAutoPrice(String(settings.autoResourcePrice ?? 50));
    setDaraja(settings.daraja || null);
    setLastPaymentError(settings.lastPaymentError || "");
    setLastPaymentErrorAt(settings.lastPaymentErrorAt || null);
  }

  useEffect(() => {
    load();
  }, []);

  function toggleGrade(slug: string) {
    setSelectedGrades((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug]);
  }

  async function refresh() {
    setError("");
    setNotice("");
    if (selectedGrades.length === 0) {
      setError("Select at least one grade before generating materials.");
      return;
    }
    setBusy(true);
    const response = await fetch("/api/admin/materials/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ grades: selectedGrades, price: Number(autoPrice) }),
    });
    const data = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) setError(data.error || "Automatic material generation failed.");
    else setNotice(`${data.refreshed} CBC-aligned drafts generated or updated for ${data.year}.`);
  }

  async function saveSettings() {
    setError("");
    const response = await fetch("/api/admin/settings/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentsEnabled, autoResourcePrice: Number(autoPrice) }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) setError(data.error || "Could not save settings.");
    else setNotice("Payment and pricing controls saved.");
  }

  async function saveWatermarkSettings() {
    setSavingWatermark(true);
    setError("");
    try {
      const response = await fetch("/api/admin/settings/branding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: watermarkEnabled, opacity: watermarkOpacity, size: watermarkSize }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) setError(data.error || "Could not save watermark settings.");
      else window.location.reload();
    } catch {
      setError("Network error: watermark settings were not saved. Check your connection and retry.");
    } finally {
      setSavingWatermark(false);
    }
  }

  async function testPaymentConnection() {
    setTestingPayment(true);
    setError("");
    const response = await fetch("/api/admin/settings/payments/test", { method: "POST" });
    const data = await response.json().catch(() => ({}));
    setTestingPayment(false);
    if (!response.ok) setError(`${data.error || "Daraja test failed."} ${data.message || ""}`.trim());
    else setNotice(data.message || "Daraja connection succeeded.");
    await load();
  }

  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const response = await fetch("/api/admin/documents", { method: "POST", body: new FormData(event.currentTarget) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) setError(data.error || "Upload failed.");
    else {
      setNotice("Material uploaded and published.");
      event.currentTarget.reset();
    }
  }

  async function status(orderId: string, value: string) {
    const response = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status: value }),
    });
    if (response.ok) {
      setNotice(`Order updated to ${value}.`);
      load();
    } else setError("Could not update order.");
  }

  return (
    <div className="space-y-8">
      {notice && <div className="auth-alert auth-alert-success" role="status">{notice}</div>}
      {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
      {lastPaymentError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900" role="alert"><p className="font-bold">Latest automatic M-Pesa error</p><p className="mt-1 break-words">{lastPaymentError}</p><p className="mt-2 text-xs text-rose-700">{lastPaymentErrorAt ? `Recorded ${new Date(lastPaymentErrorAt).toLocaleString("en-KE")}.` : "Recently recorded."} Check the Daraja readiness checklist below, correct the Vercel variable, then retry the automatic prompt.</p></div>}

      <section className="card overflow-hidden border-amber-200">
        <div className="border-b border-slate-200 p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Brand appearance</p>
          <h2 className="mt-2 text-xl font-bold">Background watermark controls</h2>
          <p className="mt-2 text-sm text-slate-600">Monitor the faint BRIAN TECH EDUCATION emblem behind the site, adjust its visibility, or remove it without deleting the app logo.</p>
        </div>
        <div className="grid gap-5 p-6 md:grid-cols-[1fr_240px]">
          <div className="space-y-4">
            <label className="flex items-center gap-3 text-sm font-semibold text-slate-800">
              <input type="checkbox" checked={watermarkEnabled} onChange={(event) => setWatermarkEnabled(event.target.checked)} />
              Show watermark across the website
            </label>
            <label className="block text-sm font-medium text-slate-700">Shadow visibility · {Math.round(watermarkOpacity * 1000) / 10}%
              <input className="mt-2 w-full accent-amber-600" type="range" min="0.01" max="0.12" step="0.005" value={watermarkOpacity} onChange={(event) => setWatermarkOpacity(Number(event.target.value))} disabled={!watermarkEnabled} />
              <span className="mt-1 flex justify-between text-xs text-slate-400"><span>Very faint</span><span>More visible</span></span>
            </label>
            <label className="block text-sm font-medium text-slate-700">Emblem size · {watermarkSize}px
              <input className="mt-2 w-full accent-amber-600" type="range" min="180" max="900" step="20" value={watermarkSize} onChange={(event) => setWatermarkSize(Number(event.target.value))} disabled={!watermarkEnabled} />
            </label>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-primary" onClick={saveWatermarkSettings} disabled={savingWatermark}>{savingWatermark ? "Saving…" : "Save appearance"}</button>
              <button type="button" className="btn-secondary" onClick={() => { setWatermarkEnabled(false); setWatermarkOpacity(0.045); setWatermarkSize(460); }}>Remove watermark</button>
              <button type="button" className="btn-secondary" onClick={() => { setWatermarkEnabled(true); setWatermarkOpacity(0.045); setWatermarkSize(460); }}>Restore default</button>
            </div>
            <p className="text-xs text-slate-500">Changes are stored in the site settings database. The preview below is representative; saved settings apply across public and dashboard pages after reload.</p>
          </div>
          <div className="flex min-h-[210px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="relative flex h-full min-h-[180px] w-full items-center justify-center rounded-xl bg-white">
              {watermarkEnabled && <div aria-hidden="true" className="absolute aspect-square max-w-[90%]" style={{ width: Math.min(watermarkSize, 200), opacity: watermarkOpacity, backgroundImage: "url('/brand/brian-tech-education-app-icon.svg')", backgroundPosition: "center", backgroundRepeat: "no-repeat", backgroundSize: "contain" }} />}
              <span className="relative z-10 text-center text-xs font-semibold text-slate-500">BRIAN TECH EDUCATION<br />Background preview</span>
              {!watermarkEnabled && <span className="absolute bottom-3 rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold text-slate-500">WATERMARK OFF</span>}
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-teal-600">Automatic content</p>
          <h2 className="mt-2 text-xl font-bold">Generate CBC draft materials</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Choose the junior-school grades and generate original lesson-plan and topical-assessment packs across the registered CBC learning areas. Existing generated drafts are updated rather than duplicated.
          </p>
          <div className="mt-5 rounded-xl border border-teal-100 bg-teal-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-slate-800">Select grades to generate</p>
              <div className="flex gap-3 text-xs font-semibold">
                <button type="button" className="text-teal-700 hover:text-teal-900" onClick={() => setSelectedGrades([...GENERATED_GRADES])}>Select Grade 7–9</button>
                <button type="button" className="text-slate-600 hover:text-slate-900" onClick={() => setSelectedGrades([])}>Clear</button>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {GENERATED_GRADES.map((slug) => (
                <label key={slug} className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm">
                  <input type="checkbox" checked={selectedGrades.includes(slug)} onChange={() => toggleGrade(slug)} />
                  {generatedGradeLabels[slug]}
                </label>
              ))}
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <label className="flex-1 text-sm font-medium text-slate-700">Price in KES<input className="input mt-1" type="number" min="0" value={autoPrice} onChange={(event) => setAutoPrice(event.target.value)} aria-label="Generated resource price" /></label>
            <button type="button" className="btn-primary self-end whitespace-nowrap" onClick={refresh} disabled={busy}>{busy ? "Generating…" : "Generate selected materials"}</button>
          </div>
          <p className="mt-3 text-xs text-slate-500">The daily Vercel Cron also refreshes all Grade 7–9 packs automatically. Review drafts before classroom use.</p>
        </section>

        <section className="card p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-orange-600">Payment control</p>
          <h2 className="mt-2 text-xl font-bold">M-Pesa checkout settings</h2>
          <label className="mt-5 flex items-center gap-3 text-sm font-medium"><input type="checkbox" checked={paymentsEnabled} onChange={(event) => setPaymentsEnabled(event.target.checked)} /> Accept new online payments</label>
          <label className="mt-4 block text-sm font-medium">Default generated-resource price<input className="input mt-1" type="number" min="0" value={autoPrice} onChange={(event) => setAutoPrice(event.target.value)} /></label>
          <div className="mt-4 flex flex-wrap gap-3"><button type="button" className="btn-secondary" onClick={saveSettings}>Save controls</button><button type="button" className="btn-secondary" onClick={testPaymentConnection} disabled={testingPayment}>{testingPayment ? "Testing Daraja…" : "Test Daraja connection"}</button></div>
          {daraja && <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600"><p className="font-bold text-slate-800">Daraja readiness</p><p className="mt-1">Mode: {daraja.environment} · {daraja.transactionType === "CustomerBuyGoodsOnline" ? "Till / Buy Goods" : "Paybill"}</p><ul className="mt-2 grid gap-1 sm:grid-cols-2">{[["Consumer key", daraja.consumerKeyConfigured], ["Consumer secret", daraja.consumerSecretConfigured], ["Business Short Code", daraja.shortcodeConfigured], ["Real Till (PartyB)", daraja.transactionType === "CustomerBuyGoodsOnline" ? daraja.tillConfigured : daraja.shortcodeConfigured], ["Passkey", daraja.passkeyConfigured], ["Callback URL", daraja.callbackConfigured], ["HTTPS callback", daraja.callbackIsHttps]].map(([label, ready]) => <li key={String(label)} className={ready ? "text-emerald-700" : "font-semibold text-rose-700"}>{ready ? "✓" : "✕"} {String(label)}</li>)}</ul><p className="mt-2">Send Money fallback: <strong>{daraja.sendMoneyNumber}</strong></p><p className="mt-2 break-all text-slate-500">STK endpoint: {daraja.stkPushEndpoint}</p>{(!daraja.consumerKeyConfigured || !daraja.consumerSecretConfigured || !daraja.shortcodeConfigured || !daraja.passkeyConfigured || !daraja.callbackConfigured || !daraja.callbackIsHttps || (daraja.transactionType === "CustomerBuyGoodsOnline" && !daraja.tillConfigured)) && <p className="mt-2 font-semibold text-rose-700">Automatic STK needs the Business Short Code, correct Till/Paybill target, passkey, consumer credentials, and a public HTTPS callback URL.</p>}</div>}
        </section>
      </div>

      <section className="card p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-600">Reviewed uploads</p>
        <h2 className="mt-2 text-xl font-bold">Publish a new material</h2>
        <p className="mt-2 text-sm text-slate-600">Choose a category, grade and learning area, then provide a PDF/DOCX upload or hosted URL.</p>
        <form onSubmit={upload} className="mt-5 grid gap-3 md:grid-cols-2">
          <input className="input" name="title" required placeholder="Material title" />
          <input className="input" name="price" required type="number" min="0" placeholder="Price in KES" />
          <select className="input" name="categoryId" required defaultValue=""><option value="" disabled>Choose category</option>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <select className="input" name="gradeId" required defaultValue=""><option value="" disabled>Choose grade</option>{grades.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <select className="input" name="subjectId" defaultValue=""><option value="">Learning area (optional)</option>{subjects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <select className="input" name="term" defaultValue="TERM_1"><option value="TERM_1">Term 1</option><option value="TERM_2">Term 2</option><option value="TERM_3">Term 3</option><option value="FULL_YEAR">Full year</option></select>
          <textarea className="input md:col-span-2" name="description" placeholder="Short description" rows={3} />
          <input className="input" name="fileUrl" type="url" placeholder="Hosted URL (if no Cloudinary upload)" />
          <input className="input" name="file" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" />
          <button type="submit" className="btn-primary md:col-span-2">Upload and publish</button>
        </form>
        {categories.length === 0 || grades.length === 0 ? <p className="mt-3 text-sm font-medium text-rose-700">The catalog could not be initialized. Refresh the page and check the production database connection.</p> : <p className="mt-3 text-xs text-slate-500">{categories.length} categories, {grades.length} grades and {subjects.length} learning areas available.</p>}
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-slate-200 p-6 sm:flex-row sm:items-end sm:justify-between">
          <div><p className="text-xs font-bold uppercase tracking-wider text-teal-600">Generated library</p><h2 className="mt-2 text-xl font-bold">Automatically generated materials</h2><p className="mt-2 text-sm text-slate-600">Open and review the CBC drafts currently stored in the marketplace.</p></div>
          <span className="text-sm font-semibold text-slate-500">{generatedMaterials.length} stored</span>
        </div>
        {generatedMaterials.length === 0 ? <div className="p-6 text-sm text-slate-600">No generated materials are stored yet. Select Grade 7–9 above and click <strong>Generate selected materials</strong>.</div> : <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">{generatedMaterials.map((material) => <div key={material.id} className="rounded-xl border border-slate-200 p-4"><div className="flex flex-wrap gap-1.5"><span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800">{material.grade.name}</span><span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-semibold text-orange-800">{material.category.name}</span></div><h3 className="mt-3 line-clamp-2 font-semibold text-slate-900">{material.title}</h3><p className="mt-1 text-sm text-slate-500">{material.subject?.name || "All learning areas"} · KES {material.price.toLocaleString("en-KE")}</p><p className="mt-2 text-xs text-slate-400">{material.lastRefreshedAt ? `Refreshed ${new Date(material.lastRefreshedAt).toLocaleDateString("en-KE")}` : "Not refreshed yet"}</p><Link href={`/documents/${material.slug}`} className="mt-3 inline-flex text-sm font-semibold text-teal-700 hover:text-teal-900">Open material →</Link></div>)}</div>}
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-slate-200 p-6"><p className="text-xs font-bold uppercase tracking-wider text-teal-600">Commerce oversight</p><h2 className="mt-2 text-xl font-bold">Recent orders</h2></div>
        <div className="divide-y divide-slate-100">
          {orders.length === 0 ? <p className="p-6 text-sm text-slate-500">No orders yet.</p> : orders.map((order) => <div key={order.id} className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between"><div><p className="font-semibold text-slate-900">{order.orderNumber} · KES {order.totalAmount.toLocaleString("en-KE")}</p><p className="text-sm text-slate-500">{order.phone} · {order.email || "No email"} · {order.items.map((item) => item.document.title).join(", ") || "Scheme order"}</p><p className="mt-1 text-xs text-slate-500">M-Pesa: <strong>{order.payment?.mpesaReceipt || "Awaiting receipt"}</strong> · Checkout: {order.payment?.checkoutRequestId || "Not available"} · {order.payment?.resultDesc || "No result message"}</p><p className="mt-1 text-xs text-slate-400">Created {new Date(order.createdAt).toLocaleString("en-KE")}{order.paidAt ? ` · Paid ${new Date(order.paidAt).toLocaleString("en-KE")}` : ""}</p>{order.downloads && order.downloads.length > 0 && <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Protected downloads</p>{order.downloads.map((download) => <div key={download.token} className="mt-2 flex flex-wrap items-center gap-2 text-xs"><span className="font-semibold text-slate-800">{download.document.title}</span><span className="text-slate-500">{download.downloadCount} download{download.downloadCount === 1 ? "" : "s"}</span><a className="font-bold text-emerald-700 hover:text-emerald-900" target="_blank" rel="noreferrer" href={`/api/downloads/${download.token}`}>Open file</a></div>)}</div>}</div><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${order.status === "PAID" ? "bg-emerald-50 text-emerald-700" : order.status === "FAILED" ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-700"}`}>{order.status}</span><a className="btn-secondary text-xs" target="_blank" rel="noreferrer" href={`/api/admin/orders/${order.id}/receipt`}>Receipt</a>{order.status === "PENDING" && <button type="button" className="btn-secondary text-xs" onClick={() => status(order.id, "PAID")}>Confirm paid</button>}{["PENDING", "PAID"].includes(order.status) && <button type="button" className="btn-secondary text-xs" onClick={() => status(order.id, "CANCELLED")}>Cancel</button>}</div></div>)}
        </div>
      </section>
    </div>
  );
}
