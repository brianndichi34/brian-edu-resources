import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/utils";
const metadataSchema = z.object({ title: z.string().min(3).max(180), description: z.string().max(5000).optional(), price: z.coerce.number().int().min(0), categoryId: z.string().min(1), gradeId: z.string().min(1), subjectId: z.string().optional(), term: z.enum(["TERM_1", "TERM_2", "TERM_3", "FULL_YEAR"]).optional(), fileUrl: z.string().url().optional() });
export async function POST(req: NextRequest) {
  const { response } = await requireAdmin();
  if (response) return response;
  try {
    const form = await req.formData();
    const parsed = metadataSchema.safeParse(Object.fromEntries(form.entries()));
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the material fields." }, { status: 400 });
    const file = form.get("file");
    let fileUrl = parsed.data.fileUrl;
    let filePublicId: string | undefined;
    let fileFormat: "PDF" | "DOCX" = "PDF";
    if (file instanceof File && file.size > 0) {
      if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) return NextResponse.json({ error: "Cloudinary is not configured. Add the Cloudinary variables or provide a hosted file URL." }, { status: 503 });
      cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET });
      const bytes = Buffer.from(await file.arrayBuffer());
      const result = await cloudinary.uploader.upload(`data:${file.type || "application/octet-stream"};base64,${bytes.toString("base64")}`, { resource_type: "raw", folder: "brian-edu-resources" });
      fileUrl = result.secure_url;
      filePublicId = result.public_id;
      fileFormat = file.name.toLowerCase().endsWith(".docx") ? "DOCX" : "PDF";
    }
    if (!fileUrl) return NextResponse.json({ error: "Choose a PDF/DOCX file or provide a hosted file URL." }, { status: 400 });
    const slug = `${slugify(parsed.data.title)}-${Date.now().toString(36)}`;
    const document = await prisma.document.create({ data: { title: parsed.data.title, slug, description: parsed.data.description, price: parsed.data.price, fileFormat, fileUrl, filePublicId, categoryId: parsed.data.categoryId, gradeId: parsed.data.gradeId, subjectId: parsed.data.subjectId || undefined, term: parsed.data.term, origin: "UPLOADED", isActive: true } });
    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch (error) {
    console.error("[admin/documents]", error);
    return NextResponse.json({ error: "Could not upload the material." }, { status: 500 });
  }
}
