import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ensureSchemeStorage } from "@/lib/scheme-storage";
import htmlToDocx from "html-to-docx";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = req.nextUrl.searchParams.get("token");
  await ensureSchemeStorage();
  let scheme = token ? await prisma.scheme.findFirst({ where: { id, accessToken: token }, include: { order: { select: { status: true, paidAt: true } } } }) : null;
  if (!scheme) return NextResponse.json({ error: "This private scheme link is invalid." }, { status: 404 });
  if (scheme.status !== "PAID" && scheme.order?.status === "PAID") {
    const paidAt = scheme.order.paidAt || new Date();
    await prisma.scheme.update({ where: { id: scheme.id }, data: { status: "PAID", paidAt } });
    scheme = { ...scheme, status: "PAID", paidAt };
  }
  if (scheme.status !== "PAID") return NextResponse.json({ error: "Complete payment before downloading this scheme." }, { status: 403 });
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${scheme.title}</title><style>@page{size:A4 landscape;margin:0.55in}body{font-family:Calibri,Arial,sans-serif;color:#172033;font-size:10pt;line-height:1.15}h1{font-size:20pt;color:#087f73;text-align:center;margin:0 0 12pt}p{margin:0 0 7pt}.note{background:#fff4df;border:1px solid #edc56b;padding:8pt;margin:9pt 0}table{border-collapse:collapse;width:100%;table-layout:fixed;font-size:8.5pt}thead{display:table-header-group}th,td{border:1px solid #7d8b98;padding:5pt;vertical-align:top;word-wrap:break-word}th{background:#087f73;color:#fff;font-weight:700}tr{page-break-inside:avoid}ul{margin:3pt 0 8pt 16pt}</style></head><body>${scheme.content}</body></html>`;
  const header = `<p style="font-family:Calibri,Arial,sans-serif;font-size:9pt;color:#087f73;text-align:center;font-weight:bold">BRIAN TECH EDUCATION · BRIAN EDU RESOURCES | Kenyan CBC Scheme of Work</p>`;
  const footer = `<p style="font-family:Calibri,Arial,sans-serif;font-size:8pt;color:#667085;text-align:center">Editable teacher copy · Generated for CBC planning · Page </p>`;
  const document = await htmlToDocx(html, header, {
    orientation: "landscape",
    pageSize: { width: 16838, height: 11906 },
    margins: { top: 720, right: 720, bottom: 720, left: 720, header: 360, footer: 360 },
    title: scheme.title,
    subject: "Kenyan CBC Scheme of Work",
    creator: "BRIAN TECH EDUCATION",
    lastModifiedBy: "BRIAN EDU RESOURCES",
    keywords: ["CBC", "Kenya", "scheme of work", "teacher resource"],
    header: true,
    footer: true,
    pageNumber: true,
    font: "Calibri",
    fontSize: 20,
    table: { row: { cantSplit: true } },
    lang: "en-KE",
  }, footer);
  const filename = `${scheme.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.docx`;
  return new NextResponse(new Uint8Array(document), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "Content-Disposition": `attachment; filename="${filename}"`, "Cache-Control": "private, no-store" } });
}
