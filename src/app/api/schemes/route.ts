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
  schoolName: z.string().trim().max(120).optional().default(""),
  setBook: z.string().trim().max(160).optional().default(""),
  phone: z.string().trim().min(9).max(15),
  teacherName: z.string().trim().max(120).optional().default(""),
  schoolPrograms: z.array(z.object({ name: z.string().trim().min(1).max(100), week: z.number().int().min(1).max(39), days: z.number().int().min(1).max(30) })).max(20).optional().default([]),
});

export async function POST(req: NextRequest) {
  const parsed = schemaInput.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Choose a Kenyan CBC grade, learning area, term, lessons per week and valid phone number." }, { status: 400 });
  const session = await auth();
  try {
    await ensureSchemeStorage();
    const priceSetting = await prisma.siteSetting.findUnique({ where: { key: "auto_resource_price_kes" } });
    const price = Math.max(1, Number(priceSetting?.value || process.env.AUTO_RESOURCE_PRICE_KES || 50));
    const accessToken = generateDownloadToken();
    const { phone, schoolPrograms, ...input } = parsed.data;
    const scheme = await prisma.scheme.create({
      data: {
        ...input,
        phone,
        accessToken,
        title: `${input.subject} Scheme of Work – ${input.grade}`,
        content: buildSchemeContent({ ...input, schoolPrograms }),
        price,
        userId: session?.user?.id,
      },
    });
    return NextResponse.json({ success: true, schemeId: scheme.id, accessToken, price: scheme.price, status: scheme.status });
  } catch (error) {
    console.error("[schemes/create]", error);
    return NextResponse.json({ error: "Your scheme could not be saved yet. The database could not initialize the scheme workspace. Please retry once; if the problem continues, ask the administrator to check the production DATABASE_URL and database permissions." }, { status: 500 });
  }
}
