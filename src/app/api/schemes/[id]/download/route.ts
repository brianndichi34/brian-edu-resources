import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { ensureSchemeStorage } from "@/lib/scheme-storage";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = req.nextUrl.searchParams.get("token");
  await ensureSchemeStorage();
  const scheme = token ? await prisma.scheme.findFirst({ where: { id, accessToken: token } }) : null;
  if (!scheme) return NextResponse.json({ error: "This private scheme link is invalid." }, { status: 404 });
  if (scheme.status !== "PAID") return NextResponse.json({ error: "Complete payment before downloading this scheme." }, { status: 403 });
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${scheme.title}</title><style>body{font-family:Arial,sans-serif;color:#172033}table{border-collapse:collapse;width:100%;font-size:10px}th,td{border:1px solid #9aa5b1;padding:6px;vertical-align:top}th{background:#e6f6f3}h1{color:#087f73}.note{background:#fff4df;padding:10px}</style></head><body>${scheme.content}</body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "application/msword; charset=utf-8", "Content-Disposition": `attachment; filename="${scheme.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.doc"`, "Cache-Control": "private, no-store" } });
}
