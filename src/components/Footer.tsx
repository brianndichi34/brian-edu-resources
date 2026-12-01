import Link from "next/link";
import { auth } from "@/lib/auth";

export async function Footer() {
  const session = await auth();
  const authenticated = Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-xs font-bold">
                BE
              </span>
              BRIAN EDU RESOURCES
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Quality Kenyan CBC educational documents for teachers, schools and tutors.
              Schemes, lesson plans, notes, exams and more.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Browse
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/documents" className="hover:text-teal-400">
                  All Documents
                </Link>
              </li>
              <li>
                <Link href="/documents?category=schemes-of-work" className="hover:text-teal-400">
                  Schemes of Work
                </Link>
              </li>
              <li>
                <Link href="/documents?category=lesson-plans" className="hover:text-teal-400">
                  Lesson Plans
                </Link>
              </li>
              <li>
                <Link href="/documents?category=term-examinations" className="hover:text-teal-400">
                  Examinations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Grades
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/documents?grade=pp1" className="hover:text-teal-400">
                  PP1 & PP2
                </Link>
              </li>
              <li>
                <Link href="/documents?grade=grade-1" className="hover:text-teal-400">
                  Grade 1–3
                </Link>
              </li>
              <li>
                <Link href="/documents?grade=grade-4" className="hover:text-teal-400">
                  Grade 4–6
                </Link>
              </li>
              <li>
                <Link href="/documents?grade=grade-7" className="hover:text-teal-400">
                  Grade 7–10 & DTE
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Support
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link href="/how-it-works" className="hover:text-teal-400">
                  How it works
                </Link>
              </li>
              <li>
                <a
                  href="https://wa.me/254700000000"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-teal-400"
                >
                  WhatsApp Support
                </a>
              </li>
              <li><Link href={authenticated ? "/account" : "/login"} className="hover:text-teal-400">{authenticated ? "My Account" : "Login"}</Link></li>
              {isAdmin && <li><Link href="/admin" className="hover:text-teal-400">Admin workspace</Link></li>}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} BRIAN EDU RESOURCES. All rights reserved.
          Built for Kenyan educators.
        </div>
      </div>
    </footer>
  );
}
