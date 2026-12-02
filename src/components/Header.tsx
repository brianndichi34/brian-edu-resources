"use client";

import Link from "next/link";
import { useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { Menu, X, ShoppingCart, Search, User } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

const NAV = [
  { href: "/scheme/create", label: "Create Scheme" },
  { href: "/lesson-plan/create", label: "Create Lesson Plan" },
  { href: "/notes/create", label: "Generate Notes" },
  { href: "/documents", label: "Documents" },
  { href: "/documents?category=schemes-of-work", label: "Schemes" },
  { href: "/documents?category=lesson-plans", label: "Lesson Plans" },
  { href: "/documents?category=term-examinations", label: "Exams" },
  { href: "/how-it-works", label: "How it works" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { data: session, status } = useSession();
  const authenticated = status === "authenticated" && Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-teal-700" aria-label="Brian Edu Resources home">
          <span className="sm:hidden"><BrandLogo compact /></span>
          <span className="hidden sm:inline"><BrandLogo /></span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-teal-700">{item.label}</Link>)}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/documents" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Search"><Search className="h-5 w-5" /></Link>
          <Link href="/cart" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Cart"><ShoppingCart className="h-5 w-5" /></Link>
          <Link href={authenticated ? "/account" : "/login"} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label={authenticated ? "My account" : "Login"}><User className="h-5 w-5" /></Link>
          <button type="button" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => <Link key={item.href} href={item.href} className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100" onClick={closeMenu}>{item.label}</Link>)}
            {authenticated ? (
              <>
                <Link href="/account" className="rounded-lg px-3 py-2.5 text-sm font-semibold text-teal-700" onClick={closeMenu}>My Account{session?.user?.name ? ` · ${session.user.name}` : ""}</Link>
                {isAdmin && <Link href="/admin" className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700" onClick={closeMenu}>Admin workspace</Link>}
                <button type="button" className="rounded-lg px-3 py-2.5 text-left text-sm font-medium text-slate-500 hover:bg-slate-100" onClick={() => { closeMenu(); signOut({ callbackUrl: "/login" }); }}>Sign out</button>
              </>
            ) : <Link href="/login" className="rounded-lg px-3 py-2.5 text-sm font-medium text-teal-700" onClick={closeMenu}>Login / Register</Link>}
          </nav>
        </div>
      )}
    </header>
  );
}
