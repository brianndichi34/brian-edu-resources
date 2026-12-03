import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpen,
  ChevronRight,
  ClipboardList,
  FileText,
  Gift,
  Grid2X2,
  Home,
  Menu,
  MessageCircle,
  Plus,
  Sparkles,
  UserRound,
  WandSparkles,
} from "lucide-react";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { refreshGeneratedMaterials } from "@/lib/cbc-generator";
import { slugify } from "@/lib/utils";
import { AccountActions } from "@/components/AccountActions";
import { BrandLogo } from "@/components/BrandLogo";

export const dynamic = "force-dynamic";

const statusStyles: Record<string, string> = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-rose-50 text-rose-700",
  CANCELLED: "bg-slate-100 text-slate-600",
  REFUNDED: "bg-violet-50 text-violet-700",
};

const SUBJECTS = [
  "English",
  "Kiswahili",
  "Mathematics",
  "Integrated Science",
  "Social Studies",
  "Creative Arts",
  "Agriculture",
  "Pre-Technical Studies",
  "Christian Religious Education",
  "Islamic Religious Education",
  "Computer Studies",
];

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("en-KE", { dateStyle: "medium" }).format(value);
}

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/account");

  const [user, orders, downloadCount, downloads, schemes, generatedMaterials] = await Promise.all([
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
        items: { select: { document: { select: { title: true } } }, take: 3 },
      },
    }),
    prisma.download.count({ where: { userId: session.user.id } }),
    prisma.download.findMany({
      where: { userId: session.user.id, order: { status: "PAID" } },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { token: true, downloadCount: true, lastDownloadedAt: true, createdAt: true, document: { select: { title: true, fileFormat: true } }, order: { select: { orderNumber: true } } },
    }),
    prisma.scheme.findMany({
      where: { userId: session.user.id },
      orderBy: { updatedAt: "desc" },
      take: 6,
      select: { id: true, accessToken: true, title: true, grade: true, subject: true, status: true },
    }),
    prisma.document.findMany({
      where: { origin: "GENERATED", isActive: true },
      orderBy: [{ lastRefreshedAt: "desc" }, { title: "asc" }],
      take: 6,
      select: { id: true, title: true, slug: true, price: true, grade: { select: { name: true } }, subject: { select: { name: true } }, category: { select: { name: true } } },
    }),
  ]);

  if (!user) redirect("/login?callbackUrl=/account");

  // If an administrator has cleared the old catalogue, seed the original automated CBC set
  // once so a teacher never lands on an empty resource dashboard.
  let automated = generatedMaterials;
  if (automated.length === 0) {
    try {
      await refreshGeneratedMaterials(prisma);
      automated = await prisma.document.findMany({
        where: { origin: "GENERATED", isActive: true },
        orderBy: [{ lastRefreshedAt: "desc" }, { title: "asc" }],
        take: 6,
        select: { id: true, title: true, slug: true, price: true, grade: { select: { name: true } }, subject: { select: { name: true } }, category: { select: { name: true } } },
      });
    } catch (error) {
      console.error("[account] automated CBC material bootstrap failed", error);
    }
  }

  const firstName = user.name?.trim().split(/\s+/)[0] || "Educator";
  const paidOrders = orders.filter((order) => order.status === "PAID").length;
  const initials = (user.name || "BE").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const currentHour = Number(new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", hour: "2-digit", hour12: false }).format(new Date()));
  const greeting = currentHour < 12 ? "morning" : currentHour < 17 ? "afternoon" : "evening";

  return (
    <div className="min-h-screen bg-[#f4f6fb] pb-24">
      <div className="border-b border-cyan-300 bg-cyan-400 text-slate-800 shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Open main menu" className="rounded-lg p-1.5 hover:bg-cyan-300"><Menu className="h-6 w-6" /></Link>
            <Link href="/" aria-label="BRIAN TECH EDUCATION home"><BrandLogo compact /></Link>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold sm:gap-3">
            <span className="hidden sm:inline">{user.name || "Teacher"}</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">{initials}</span>
            <AccountActions />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:py-10">
        <section className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Welcome back to your dashboard</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">Good {greeting}, {firstName}.</h1>
          </div>
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white sm:flex">{initials}</div>
        </section>

        <section className="mt-6 flex items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-[#123c52] via-blue-800 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div>
            <p className="text-sm font-semibold text-cyan-100">Your teaching resource hub</p>
            <p className="mt-2 text-2xl font-extrabold sm:text-3xl">Plan. Create. Teach.</p>
            <p className="mt-2 text-xs text-blue-100">{automated.length} ready-made CBC resources available · Create and preview your own drafts free</p>
          </div>
          <Link href="/documents" className="shrink-0 rounded-xl border border-white/40 bg-white/10 px-4 py-3 text-sm font-bold backdrop-blur transition hover:bg-white/20">Browse resources</Link>
        </section>

        <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link href="/scheme/create" className="dashboard-action"><span className="dashboard-action-icon bg-blue-50 text-blue-700"><FileText className="h-6 w-6" /></span><span>Create Scheme</span><span className="text-xs font-normal text-slate-500">Customise term plan</span></Link>
          <Link href="/lesson-plan/create" className="dashboard-action"><span className="dashboard-action-icon bg-emerald-50 text-emerald-700"><BookOpen className="h-6 w-6" /></span><span>Lesson Plans</span><span className="text-xs font-normal text-slate-500">Prepare a lesson</span></Link>
          <Link href="/documents?category=schemes-of-work" className="dashboard-action"><span className="dashboard-action-icon bg-orange-50 text-orange-600"><ClipboardList className="h-6 w-6" /></span><span>Ready Schemes</span><span className="text-xs font-normal text-slate-500">Browse templates</span></Link>
          <Link href="/account#downloads" className="dashboard-action"><span className="dashboard-action-icon bg-purple-50 text-purple-700"><Gift className="h-6 w-6" /></span><span>My Downloads</span><span className="text-xs font-normal text-slate-500">Open purchased files</span></Link>
        </section>

        {user.role === "ADMIN" && <section className="mt-5 flex flex-col gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-black uppercase tracking-wider text-indigo-700">Administrator workspace</p><p className="mt-1 text-sm text-indigo-950">Manage teachers&apos; resources, published materials, orders and M-Pesa settings.</p></div><Link href="/admin" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-indigo-700 px-4 py-3 text-sm font-bold text-white hover:bg-indigo-800">Open admin control room <ChevronRight className="ml-2 h-4 w-4" /></Link></section>}

        <section id="my-schemes" className="mt-8">
          <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-extrabold text-slate-900">Recent Schemes</h2><Link href="#automated-resources" className="text-sm font-semibold text-blue-700">View all →</Link></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {schemes.length === 0 ? (
              <div className="py-5 text-center"><FileText className="mx-auto h-12 w-12 text-slate-300" /><p className="mt-3 text-slate-500">No schemes yet.</p><Link href="/scheme/create" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white shadow hover:bg-blue-700"><Plus className="h-5 w-5" /> Create your first scheme</Link></div>
            ) : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{schemes.map((scheme) => <Link key={scheme.id} href={`/scheme/${scheme.id}?token=${encodeURIComponent(scheme.accessToken)}`} className="rounded-xl border border-slate-100 bg-slate-50 p-4 hover:border-blue-300 hover:bg-blue-50"><p className="font-bold text-slate-900">{scheme.title}</p><p className="mt-1 text-sm text-slate-500">{scheme.grade} · {scheme.subject}</p><span className="mt-3 inline-flex rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">{scheme.status}</span></Link>)}</div>}
          </div>
        </section>

        <section id="downloads" className="mt-8 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-600">Paid access</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Download centre</h2><p className="mt-1 text-sm text-slate-500">Reopen your unlocked Word schemes and purchased CBC resources anytime.</p></div><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{schemes.filter((scheme) => scheme.status === "PAID").length + downloads.length} unlocked</span></div>
          {schemes.some((scheme) => scheme.status === "PAID") && <div className="mt-4 grid gap-3 sm:grid-cols-2"><div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4"><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Word schemes</p>{schemes.filter((scheme) => scheme.status === "PAID").map((scheme) => <div key={scheme.id} className="mt-3 flex flex-wrap items-center justify-between gap-2"><div><p className="font-bold text-slate-900">{scheme.title}</p><p className="text-xs text-slate-600">{scheme.grade} · {scheme.subject}</p></div><div className="flex gap-2"><Link className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-emerald-800" href={`/scheme/${scheme.id}?token=${encodeURIComponent(scheme.accessToken)}`}>Open & edit</Link><a className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white" href={`/api/schemes/${scheme.id}/download?token=${encodeURIComponent(scheme.accessToken)}`}>Word</a></div></div>)}</div></div>}
          {downloads.length > 0 ? <div className="mt-4 grid gap-3 sm:grid-cols-2">{downloads.map((download) => <div key={download.token} className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-start justify-between gap-3"><div><p className="font-bold text-slate-900">{download.document.title}</p><p className="mt-1 text-xs text-slate-500">{download.document.fileFormat} · Order {download.order.orderNumber}</p></div><span className="rounded-full bg-white px-2 py-1 text-[11px] font-bold text-slate-600">{download.downloadCount} opened</span></div><a className="mt-3 inline-flex rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white" href={`/api/downloads/${download.token}`}>Download again</a></div>)}</div> : <p className="mt-4 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-500">Your purchased resource downloads will appear here after payment confirmation.</p>}
        </section>

        <section id="automated-resources" className="mt-8">
          <div className="mb-3 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-blue-600">Updated automatically</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">CBC resource desk</h2></div><Link href="/documents" className="text-sm font-semibold text-blue-700">Browse all →</Link></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{automated.map((resource) => <Link key={resource.id} href={`/documents/${resource.slug}`} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"><div className="flex items-start justify-between gap-3"><span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">CBC AUTO</span><Sparkles className="h-4 w-4 text-orange-500" /></div><h3 className="mt-3 line-clamp-2 font-bold text-slate-900">{resource.title}</h3><p className="mt-2 text-xs text-slate-500">{resource.grade.name} · {resource.subject?.name || "All subjects"} · {resource.category.name}</p><p className="mt-3 text-sm font-bold text-blue-700">KES {resource.price.toLocaleString("en-KE")} · Preview →</p></Link>)}</div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold text-slate-900">Browse Subjects</h2><Link href="/documents" className="text-sm font-semibold text-blue-700">All subjects →</Link></div>
          <div className="mt-4 flex gap-2 border-b border-slate-200 pb-2 text-sm font-bold"><span className="border-b-2 border-blue-600 px-3 pb-2 text-blue-700">Junior / CBC</span><span className="px-3 pb-2 text-slate-400">Primary / CBC</span></div>
          <div className="mt-4 flex flex-wrap gap-2">{SUBJECTS.map((subject) => <Link key={subject} href={`/documents?subject=${slugify(subject)}`} className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 hover:bg-blue-100">{subject}</Link>)}</div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <Link href="/lesson-plan/create" className="rounded-2xl border border-blue-200 bg-blue-50 p-5"><WandSparkles className="h-6 w-6 text-blue-700" /><h2 className="mt-3 font-bold text-slate-900">Lesson-plan workspace</h2><p className="mt-1 text-sm text-slate-600">Create, edit and preview a structured CBC lesson plan.</p></Link>
          <Link href="/notes/create" className="rounded-2xl border border-orange-200 bg-orange-50 p-5"><FileText className="h-6 w-6 text-orange-700" /><h2 className="mt-3 font-bold text-slate-900">Teaching notes</h2><p className="mt-1 text-sm text-slate-600">Generate notes, revision questions and marking guidance.</p></Link>
          <Link href="/how-it-works" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><MessageCircle className="h-6 w-6 text-emerald-700" /><h2 className="mt-3 font-bold text-slate-900">Need support?</h2><p className="mt-1 text-sm text-slate-600">See payment, editing, preview and secure download help.</p></Link>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-slate-400">Account activity</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Orders and downloads</h2></div><span className="text-sm text-slate-500">{downloadCount} downloads · {paidOrders} paid orders</span></div>
          {orders.length > 0 && <div className="mt-4 divide-y divide-slate-100">{orders.slice(0, 3).map((order) => <div key={order.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-800">{order.orderNumber}</p><p className="text-xs text-slate-500">{formatDate(order.createdAt)} · {order.items.map((item) => item.document.title).join(", ") || "Resource order"}</p></div><span className={`w-fit rounded-full px-2.5 py-1 text-xs font-bold ${statusStyles[order.status] || "bg-slate-100 text-slate-600"}`}>{order.status}</span></div>)}</div>}
          {orders.length === 0 && <p className="mt-4 text-sm text-slate-500">Your paid downloads and M-Pesa orders will appear here.</p>}
        </section>

        {user.role === "ADMIN" && <section className="mt-8 rounded-2xl border border-teal-200 bg-teal-50 p-5"><p className="text-xs font-bold uppercase tracking-[.18em] text-teal-700">Administrator access</p><h2 className="mt-1 text-xl font-extrabold text-slate-900">Manage automated materials and payments</h2><p className="mt-2 text-sm text-slate-600">Refresh CBC resources, review generated documents, publish materials, control pricing and diagnose M-Pesa.</p><Link href="/admin" className="mt-4 inline-flex rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800">Open admin workspace <ChevronRight className="ml-1 h-4 w-4" /></Link></section>}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-2 shadow-[0_-4px_20px_rgba(15,23,42,.08)] backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around text-[10px] font-semibold text-slate-500"><Link href="/account" className="flex flex-col items-center gap-1 text-emerald-600"><Home className="h-5 w-5" />Home</Link><Link href="#my-schemes" className="flex flex-col items-center gap-1"><Grid2X2 className="h-5 w-5" />My Schemes</Link><Link href="/scheme/create" aria-label="Create scheme" className="-mt-7 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30"><Plus className="h-7 w-7" /></Link><Link href="/lesson-plan/create" className="flex flex-col items-center gap-1"><BookOpen className="h-5 w-5" />Lesson Plans</Link><Link href="/notes/create" className="flex flex-col items-center gap-1"><UserRound className="h-5 w-5" />My Notes</Link></div>
      </nav>
    </div>
  );
}
