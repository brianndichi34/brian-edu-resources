import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { generateDownloadToken } from "@/lib/utils";
import { buildSchemeContent, CBC_GRADES, CBC_SUBJECTS } from "@/lib/scheme-generator";
import { ensureSchemeStorage } from "@/lib/scheme-storage";

const schemaInput = z.object({
  grade: z.enum(CBC_GRADES),
  subject: z.enum(CBC_SUBJECTS),
  term: z.enum(["TERM_1", "TERM_2", "TERM_3", "FULL_YEAR"]),
  lessonsPerWeek: z.number().int().min(1).max(20),
  firstTeachingWeek: z.number().int().min(1).max(39).optional().default(1),
  schoolName: z.string().trim().max(120).optional().default(""),
  setBook: z.string().trim().max(160).optional().default(""),
  curriculumStart: z.string().trim().max(160).optional().default(""),
  curriculumEnd: z.string().trim().max(160).optional().default(""),
  textbookToc: z.string().max(30000).optional().default(""),
  phone: z.string().trim().min(9).max(15),
  teacherName: z.string().trim().max(120).optional().default(""),
  topics: z.array(z.object({ strand: z.string().trim().min(1).max(120), subStrand: z.string().trim().min(1).max(160), topic: z.string().trim().max(200).optional().default("") })).min(1).max(120),
  breaks: z.array(z.object({ week: z.number().int().min(1).max(39), name: z.string().trim().min(1).max(100), days: z.number().int().min(1).max(30) })).max(20).optional().default([]),
  schoolPrograms: z.array(z.object({ name: z.string().trim().min(1).max(100), week: z.number().int().min(1).max(39), days: z.number().int().min(1).max(30) })).max(20).optional().default([]),
});

function storageDiagnostic(error: unknown) {
  const candidate = error as { code?: string; message?: string };
  const message = candidate?.message || "";
  if (!process.env.DATABASE_URL || ["P1001", "P1011", "P1012", "P1013"].includes(candidate?.code || "") || /can't reach|not found.*DATABASE_URL|environment variable/i.test(message)) return "DB_NOT_CONFIGURED";
  if (["P1010"].includes(candidate?.code || "") || /permission denied|must be owner|not enough privilege/i.test(message)) return "DB_PERMISSION_DENIED";
  if (["P2021", "P2022"].includes(candidate?.code || "") || /does not exist|unknown argument|column .* does not exist|type .* does not exist/i.test(message)) return "SCHEME_SCHEMA_MISMATCH";
  return "SCHEME_STORAGE_INIT_FAILED";
}

function safeDiagnosticDetail(error: unknown) {
  const candidate = error as { code?: string; message?: string };
  return `${candidate?.code || "UNKNOWN"}: ${(candidate?.message || "Unknown database error")
    .split("\n")[0]
    .replace(/postgres(?:ql)?:\/\/[^\s)]+/gi, "[database-url-redacted]")
    .replace(/password\s*=\s*[^\s;]+/gi, "password=[redacted]")
    .slice(0, 280)}`;
}

export async function POST(req: NextRequest) {
  const parsed = schemaInput.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Choose a Kenyan CBC grade, learning area, term, lessons per week and valid phone number." }, { status: 400 });
  const session = await auth();
  try {
    await ensureSchemeStorage();
    const priceSetting = await prisma.siteSetting.findUnique({ where: { key: "auto_resource_price_kes" } });
    const price = Math.max(1, Number(priceSetting?.value || process.env.AUTO_RESOURCE_PRICE_KES || 50));
    const accessToken = generateDownloadToken();
    const { phone, schoolPrograms, topics, breaks, ...input } = parsed.data;
    const scheme = await prisma.scheme.create({
      data: {
        ...input,
        phone,
        accessToken,
        title: `${input.subject} Scheme of Work – ${input.grade}`,
        content: buildSchemeContent({ ...input, schoolPrograms, topics, breaks }),
        price,
        userId: session?.user?.id,
      },
    });
    return NextResponse.json({ success: true, schemeId: scheme.id, accessToken, price: scheme.price, status: scheme.status });
  } catch (error) {
    console.error("[schemes/create]", error);
    const code = storageDiagnostic(error);
    const message = code === "DB_NOT_CONFIGURED"
      ? "Production DATABASE_URL is missing or the database cannot be reached. Add the production database connection in Vercel, redeploy, then retry."
      : code === "DB_PERMISSION_DENIED"
        ? "The production database user cannot create or alter the scheme workspace. Grant the Vercel database user schema-creation permission, redeploy, then retry."
        : code === "SCHEME_SCHEMA_MISMATCH"
          ? "The production scheme tables are still out of sync with Prisma. Redeploy with the correct production DATABASE_URL so Prisma can synchronize the schema, then retry."
          : "The production database rejected scheme workspace initialization. Check the Vercel runtime logs for the recorded database error.";
    return NextResponse.json({ error: message, diagnosticCode: code, diagnosticDetail: safeDiagnosticDetail(error) }, { status: 500 });
  }
}
