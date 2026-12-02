import Link from "next/link";
import { Search, BookOpen, FileText, ClipboardList, GraduationCap, MessageCircle, ShieldCheck, Zap } from "lucide-react";

const CATEGORIES = [
  { name: "Schemes of Work", slug: "schemes-of-work", icon: ClipboardList },
  { name: "Lesson Plans", slug: "lesson-plans", icon: BookOpen },
  { name: "Records of Work", slug: "records-of-work", icon: FileText },
  { name: "Term Examinations", slug: "term-examinations", icon: GraduationCap },
  { name: "Termly Notes", slug: "termly-notes", icon: BookOpen },
  { name: "Holiday Assignments", slug: "holiday-assignments", icon: FileText },
];

const GRADES = [
  "PP1", "PP2", "Grade 1", "Grade 2", "Grade 3", "Grade 4",
  "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "DTE",
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-600 text-white">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:py-28">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-teal-100">
              Kenya CBC · PP1 to Grade 10 & DTE
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Teaching documents for every grade and term
            </h1>
            <p className="mt-4 text-lg text-teal-50">
              Create and edit Kenyan CBC schemes for free, then browse lesson plans, notes, exams and other classroom resources. Pay only when you download a protected document, using M-Pesa or phone-only checkout.
            </p>
            <div className="mt-6 flex flex-wrap gap-3"><Link href="/scheme/create" className="rounded-xl bg-white px-5 py-3 font-semibold text-teal-700 shadow-lg hover:bg-teal-50">Create a free scheme</Link><Link href="/documents" className="rounded-xl border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">Explore resources</Link><Link href="/register" className="rounded-xl border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">Create free account</Link><Link href="/login" className="rounded-xl border border-white/40 px-5 py-3 font-semibold text-white hover:bg-white/10">Teacher login</Link></div>

            <form action="/documents" method="get" className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  name="q"
                  placeholder="e.g. Grade 8 Mathematics Term 1 Schemes"
                  className="w-full rounded-xl border-0 py-3.5 pl-11 pr-4 text-slate-900 shadow-lg placeholder:text-slate-400 focus:ring-2 focus:ring-teal-300"
                />
              </div>
              <button type="submit" className="rounded-xl bg-white px-6 py-3.5 font-semibold text-teal-700 shadow-lg hover:bg-teal-50">
                Search
              </button>
            </form>

            <div className="mt-8 flex flex-wrap gap-4 text-sm text-teal-100">
              <span className="flex items-center gap-1.5"><Zap className="h-4 w-4" /> Free draft creation</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Secure M-Pesa</span>
              <span className="flex items-center gap-1.5"><MessageCircle className="h-4 w-4" /> WhatsApp support</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-8 sm:grid-cols-4 sm:px-6">
          {[
            { label: "Document types", value: "11+" },
            { label: "Education levels", value: "13" },
            { label: "Pay with", value: "M-Pesa" },
            { label: "Support", value: "WhatsApp" },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <div className="text-2xl font-bold text-teal-700">{s.value}</div>
              <div className="text-sm text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Browse by document type</h2>
            <p className="mt-1 text-slate-600">Pick a type, then filter by grade and term.</p>
          </div>
          <Link href="/documents" className="text-sm font-semibold text-teal-700 hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/documents?category=${cat.slug}`}
              className="card group flex items-start gap-4 p-5 transition hover:border-teal-300 hover:shadow-md"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700 group-hover:bg-teal-100">
                <cat.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 group-hover:text-teal-700">{cat.name}</h3>
                <p className="mt-0.5 text-sm text-slate-500">Browse & download</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Grades */}
      <section className="bg-slate-100/80">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-bold text-slate-900">Browse by grade</h2>
          <p className="mt-1 text-slate-600">From Pre-Primary to Diploma in Teacher Education.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {GRADES.map((g) => (
              <Link
                key={g}
                href={`/documents?grade=${g.toLowerCase().replace(/\s+/g, "-")}`}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
              >
                {g}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6"><div className="grid gap-4 md:grid-cols-3"><Link href="/scheme/create" className="card group p-6 transition hover:border-teal-300 hover:shadow-md"><p className="text-xs font-bold uppercase tracking-wider text-teal-600">Create free</p><h2 className="mt-2 text-xl font-bold text-slate-900 group-hover:text-teal-700">Scheme of Work Generator</h2><p className="mt-2 text-sm leading-6 text-slate-600">Build a structured CBC term scheme, edit the weekly plan and pay only for protected downloads.</p></Link><Link href="/lesson-plan/create" className="card group p-6 transition hover:border-blue-300 hover:shadow-md"><p className="text-xs font-bold uppercase tracking-wider text-blue-600">Create free</p><h2 className="mt-2 text-xl font-bold text-slate-900 group-hover:text-blue-700">Lesson Plan Generator</h2><p className="mt-2 text-sm leading-6 text-slate-600">Create, edit and preview a structured lesson plan by Kenyan grade, learning area and term.</p></Link><Link href="/notes/create" className="card group p-6 transition hover:border-orange-300 hover:shadow-md"><p className="text-xs font-bold uppercase tracking-wider text-orange-600">Create free</p><h2 className="mt-2 text-xl font-bold text-slate-900 group-hover:text-orange-700">Teaching Notes Generator</h2><p className="mt-2 text-sm leading-6 text-slate-600">Generate notes, examples, activities, revision questions and marking guidance for your next lesson.</p></Link></div></section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900">How it works</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-slate-600">
          Simple, fast and secure for Kenyan teachers.
        </p>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {[
            {
              step: "1",
              title: "Find your document",
              desc: "Search by grade, subject, term or document type. Preview details before buying.",
            },
            {
              step: "2",
              title: "Pay with M-Pesa",
              desc: "Add to cart, checkout and complete STK Push. Enter your PIN on your phone.",
            },
            {
              step: "3",
              title: "Download instantly",
              desc: "After payment is confirmed, secure downloads appear on screen and in your account; email is optional.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-600 text-lg font-bold text-white">
                {item.step}
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-teal-700 py-12 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold">Need help finding a document?</h2>
          <p className="mt-2 text-teal-100">
            Chat with us on WhatsApp. We can help locate resources or prepare custom packs for schools.
          </p>
          <a
            href="https://wa.me/254700000000?text=Hello%20Brian%20Edu%20Resources%2C%20I%20need%20help%20finding%20a%20document."
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-teal-800 shadow hover:bg-teal-50"
          >
            <MessageCircle className="h-5 w-5" />
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </div>
  );
}
