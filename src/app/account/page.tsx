import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { AccountActions } from "@/components/AccountActions";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-600",
  REFUNDED: "bg-violet-50 text-violet-700",
};

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
  }).format(value);
}

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/account");

  const [user, orders, downloadCount, schemes] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: { name: true, email: true, role: true, createdAt: true },
    }),
    prisma.order.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        orderNumber: true,
        totalAmount: true,
        status: true,
        createdAt: true,
        items: {
          select: { document: { select: { title: true } } },
          take: 3,
        },
      },
    }),
    prisma.download.count({ where: { userId: session.user.id } }),
    prisma.scheme.findMany({ where: { userId: session.user.id }, orderBy: { updatedAt: "desc" }, take: 10, select: { id: true, accessToken: true, title: true, grade: true, subject: true, status: true } }),
  ]);

  if (!user) redirect("/login?callbackUrl=/account");

  const firstName = user.name?.trim().split(/\s+/)[0] || "Educator";
  const paidOrders = orders.filter((order) => order.status === "PAID").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="rounded-3xl bg-gradient-to-br from-teal-700 via-cyan-700 to-blue-800 p-6 text-white shadow-xl sm:p-9">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-cyan-100">My learning desk</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Welcome, {firstName}.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-cyan-50 sm:text-base">
              Manage your BRIAN EDU RESOURCES account, review M-Pesa orders and return to your secure downloads.
            </p>
          </div>
          <AccountActions />
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Completed orders</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{paidOrders}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Secure downloads</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{downloadCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Member since</p>
          <p className="mt-2 text-lg font-bold text-slate-900">{formatDate(user.createdAt)}</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link href="/scheme/create" className="rounded-2xl bg-teal-700 p-4 text-sm font-bold text-white shadow-sm hover:bg-teal-800">＋ Create scheme</Link>
        <Link href="/documents?category=lesson-plans" className="rounded-2xl bg-blue-50 p-4 text-sm font-bold text-blue-800 hover:bg-blue-100">Lesson plans</Link>
        <Link href="/documents?category=teachers-notes" className="rounded-2xl bg-orange-50 p-4 text-sm font-bold text-orange-800 hover:bg-orange-100">Generate / browse notes</Link>
        <Link href="/documents" className="rounded-2xl bg-slate-100 p-4 text-sm font-bold text-slate-800 hover:bg-slate-200">Browse resources</Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-600">Purchase history</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">Your orders</h2>
            </div>
            <Link href="/documents" className="text-sm font-semibold text-teal-700 hover:text-teal-900">Browse resources →</Link>
          </div>

          {orders.length === 0 ? (
            <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
              <p className="font-semibold text-slate-800">No orders yet</p>
              <p className="mt-1 text-sm text-slate-500">Find CBC-ready resources for your next lesson or assessment.</p>
              <Link href="/documents" className="mt-4 inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">Explore documents</Link>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100">
              {orders.map((order) => (
                <div key={order.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{order.orderNumber}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDate(order.createdAt)} · {order.items.map((item) => item.document.title).join(", ") || "Resource order"}</p>
                  </div>
                  <div className="flex items-center gap-3 sm:shrink-0">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyles[order.status] || "bg-slate-100 text-slate-600"}`}>{order.status}</span>
                    <span className="text-sm font-bold text-slate-900">KES {order.totalAmount.toLocaleString("en-KE")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-600">Account details</p>
            <h2 className="mt-1 text-xl font-bold text-slate-900">Your profile</h2>
            <dl className="mt-5 space-y-4 text-sm">
              <div><dt className="text-slate-500">Name</dt><dd className="mt-1 font-semibold text-slate-900">{user.name || "Not provided"}</dd></div>
              <div><dt className="text-slate-500">Login email</dt><dd className="mt-1 break-all font-semibold text-slate-900">{user.email}</dd></div>
              <div><dt className="text-slate-500">Account type</dt><dd className="mt-1 font-semibold text-slate-900">{user.role === "ADMIN" ? "Administrator" : "Educator / learner"}</dd></div>
            </dl>
          </section>

          {user.role === "ADMIN" && (
            <section className="rounded-2xl border border-teal-100 bg-teal-50 p-6">
              <p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Administrator access</p>
              <h2 className="mt-1 text-xl font-bold text-slate-900">Manage the marketplace</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">Refresh CBC draft materials, publish reviewed files, control payments and review orders.</p>
              <Link href="/admin" className="mt-4 inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800">Open admin workspace →</Link>
            </section>
          )}
        </aside>
      </div>
      <section className="mt-8 rounded-2xl border border-teal-100 bg-teal-50 p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">CBC planner</p><h2 className="mt-1 text-2xl font-bold text-slate-900">Your editable schemes</h2></div><Link href="/scheme/create" className="text-sm font-semibold text-teal-800 hover:underline">Create another scheme →</Link></div>
        {schemes.length === 0 ? <p className="mt-4 text-sm text-slate-600">You have not created a scheme yet.</p> : <div className="mt-5 grid gap-3 md:grid-cols-2">{schemes.map((scheme) => <div key={scheme.id} className="rounded-xl bg-white p-4"><p className="font-semibold text-slate-900">{scheme.title}</p><p className="mt-1 text-sm text-slate-500">{scheme.grade} · {scheme.subject} · {scheme.status}</p><Link href={`/scheme/${scheme.id}?token=${encodeURIComponent(scheme.accessToken)}`} className="mt-3 inline-flex text-sm font-semibold text-teal-700 hover:underline">Open workspace →</Link></div>)}</div>}
      </section>
    </div>
  );
}
