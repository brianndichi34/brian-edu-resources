import Link from "next/link";
import { Prisma, Term } from "@prisma/client";
import { Search } from "lucide-react";
import prisma from "@/lib/prisma";
import { formatKES } from "@/lib/utils";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  category?: string;
  grade?: string;
  subject?: string;
  term?: string;
  page?: string;
};

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  if (!process.env.DATABASE_URL) {
    return <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6"><div className="card p-10"><h1 className="text-2xl font-bold text-slate-900">Resources are being connected</h1><p className="mt-3 text-slate-600">The administrator needs to add the production database before the CBC marketplace catalogue can load.</p></div></div>;
  }
  const q = params.q?.trim();
  const category = params.category;
  const grade = params.grade;
  const page = Math.max(1, parseInt(params.page || "1", 10));
  const limit = 24;
  const skip = (page - 1) * limit;

  const where: Prisma.DocumentWhereInput = { isActive: true };
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }
  if (category) where.category = { slug: category };
  if (grade) where.grade = { slug: grade };
  if (params.subject) where.subject = { slug: params.subject };
  if (params.term) {
    const map: Record<string, Term> = {
      "term-1": Term.TERM_1,
      "term-2": Term.TERM_2,
      "term-3": Term.TERM_3,
      "full-year": Term.FULL_YEAR,
    };
    if (map[params.term]) where.term = map[params.term];
  }

  const [documents, total, categories, grades] = await Promise.all([
    prisma.document.findMany({
      where,
      include: {
        category: true,
        grade: true,
        subject: true,
      },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.document.count({ where }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
    prisma.grade.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const totalPages = Math.ceil(total / limit);
  const pageHref = (nextPage: number) => {
    const query = new URLSearchParams();
    const values = { ...params, page: String(nextPage) };
    Object.entries(values).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });
    return `/documents?${query.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Educational Documents</h1>
        <p className="mt-1 text-slate-600">
          Search and filter CBC resources for Kenyan teachers and schools.
        </p>
      </div>

      {/* Search & filters */}
      <form className="mb-8 space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search e.g. Grade 8 Mathematics Term 1 Schemes of Work"
            className="input pl-11"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <select name="category" defaultValue={category || ""} className="input">
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select name="grade" defaultValue={grade || ""} className="input">
            <option value="">All grades</option>
            {grades.map((g) => (
              <option key={g.id} value={g.slug}>
                {g.name}
              </option>
            ))}
          </select>
          <select name="term" defaultValue={params.term || ""} className="input">
            <option value="">All terms</option>
            <option value="term-1">Term 1</option>
            <option value="term-2">Term 2</option>
            <option value="term-3">Term 3</option>
            <option value="full-year">Full Year</option>
          </select>
        </div>
        <button type="submit" className="btn-primary w-full sm:w-auto">
          Apply filters
        </button>
      </form>

      <p className="mb-4 text-sm text-slate-500">
        {total} document{total !== 1 ? "s" : ""} found
      </p>

      {documents.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-slate-600">No documents match your filters yet.</p>
          <Link href="/documents" className="mt-4 inline-block text-teal-700 font-medium hover:underline">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <Link
              key={doc.id}
              href={`/documents/${doc.slug}`}
              className="card group flex flex-col overflow-hidden transition hover:border-teal-300 hover:shadow-md"
            >
              <div className="flex flex-1 flex-col p-5">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-800">
                    {doc.grade.name}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {doc.category.name}
                  </span>
                </div>
                <h2 className="font-semibold text-slate-900 group-hover:text-teal-700 line-clamp-2">
                  {doc.title}
                </h2>
                {doc.subject && (
                  <p className="mt-1 text-sm text-slate-500">{doc.subject.name}</p>
                )}
                <div className="mt-auto flex items-center justify-between pt-4">
                  <span className="text-lg font-bold text-teal-700">
                    {formatKES(doc.price)}
                  </span>
                  <span className="text-xs uppercase text-slate-400">{doc.fileFormat}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex justify-center gap-2">
          {page > 1 && (
            <Link
              href={pageHref(page - 1)}
              className="btn-secondary"
            >
              Previous
            </Link>
          )}
          <span className="flex items-center px-3 text-sm text-slate-600">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={pageHref(page + 1)}
              className="btn-secondary"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
