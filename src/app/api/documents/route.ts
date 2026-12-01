import { NextRequest, NextResponse } from "next/server";
import { Prisma, Term } from "@prisma/client";
import prisma from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ error: "The document catalogue is not configured yet. Add DATABASE_URL." }, { status: 503 });
    }
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const category = searchParams.get("category");
    const grade = searchParams.get("grade");
    const subject = searchParams.get("subject");
    const term = searchParams.get("term");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
    const skip = (page - 1) * limit;

    const where: Prisma.DocumentWhereInput = { isActive: true };

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }
    if (category) {
      where.category = { slug: category };
    }
    if (grade) {
      where.grade = { slug: grade };
    }
    if (subject) {
      where.subject = { slug: subject };
    }
    if (term) {
      const termMap: Record<string, Term> = {
        "term-1": Term.TERM_1,
        "term-2": Term.TERM_2,
        "term-3": Term.TERM_3,
        "full-year": Term.FULL_YEAR,
      };
      if (termMap[term]) where.term = termMap[term];
    }

    const [documents, total] = await Promise.all([
      prisma.document.findMany({
        where,
        include: {
          category: { select: { name: true, slug: true } },
          grade: { select: { name: true, slug: true } },
          subject: { select: { name: true, slug: true } },
        },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
      }),
      prisma.document.count({ where }),
    ]);

    return NextResponse.json({
      documents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[api/documents]", error);
    return NextResponse.json(
      { error: "Failed to fetch documents" },
      { status: 500 }
    );
  }
}
