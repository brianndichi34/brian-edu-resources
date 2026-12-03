"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { ChevronDown, Menu, X, Search, UserRound, Sparkles } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const NAV = [
  { href: "/create", label: "Resource studio" },
  { href: "/documents", label: "Library" },
  { href: "/documents?category=schemes-of-work", label: "Schemes" },
  { href: "/documents?category=lesson-plans", label: "Lesson plans" },
  { href: "/documents?category=term-examinations", label: "Assessments" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();
  const authenticated = status === "authenticated" && Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";
  const close = () => setOpen(false);
  return <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6"><Link href="/" aria-label="Brian Edu Resources home"><span className="sm:hidden"><BrandLogo compact /></span><span className="hidden sm:inline"><BrandLogo /></span></Link>
      <nav className="hidden items-center gap-1 lg:flex">{NAV.map((item) => <Link key={item.href} href={item.href} className="rounded-xl px-3 py-2 text-sm font-bold text-slate-600 hover:bg-cyan-50 hover:text-cyan-800">{item.label}</Link>)}<Link href="/how-it-works" className="rounded-xl px-3 py-2 text-sm font-bold text-slate-600 hover:bg-cyan-50 hover:text-cyan-800">How it works</Link>{authenticated && isAdmin && <Link href="/admin" className="rounded-xl px-3 py-2 text-sm font-extrabold text-indigo-700 hover:bg-indigo-50">Admin control room</Link>}</nav>
      <div className="flex items-center gap-1.5"><Link href="/documents" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Search resource library"><Search className="h-5 w-5" /></Link>{authenticated ? <><Link href="/account" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:flex"><UserRound className="h-4 w-4 text-cyan-700" /> My workspace <ChevronDown className="h-3.5 w-3.5" /></Link><button type="button" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-400 hover:bg-slate-100 sm:block" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button></> : <Link href="/login" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 sm:flex"><UserRound className="h-4 w-4 text-cyan-700" /> Sign in</Link>}<Link href="/create" className="hidden items-center gap-2 rounded-xl bg-cyan-600 px-3 py-2 text-sm font-bold text-white shadow-sm hover:bg-cyan-700 md:flex"><Sparkles className="h-4 w-4" /> Create</Link><button type="button" className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button></div>
    </div>
    {open && <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden"><nav className="flex flex-col gap-1">{NAV.map((item) => <Link key={item.href} href={item.href} onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-cyan-50">{item.label}</Link>)}<Link href="/how-it-works" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 hover:bg-cyan-50">How it works</Link>{authenticated ? <><Link href="/account" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-black text-cyan-700">My workspace{session?.user?.name ? ` · ${session.user.name}` : ""}</Link>{isAdmin && <Link href="/admin" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-bold text-indigo-700">Admin control room</Link>}<button type="button" onClick={() => { close(); signOut({ callbackUrl: "/" }); }} className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-500 hover:bg-slate-100">Sign out</button></> : <Link href="/login" onClick={close} className="rounded-xl px-3 py-2.5 text-sm font-black text-cyan-700">Sign in / create account</Link>}</nav></div>}
  </header>;
}
