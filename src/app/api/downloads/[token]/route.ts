import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

function plainText(html: string) {
  return html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\r/g, "").split("\n").map((line) => line.trim()).filter(Boolean).join("\n");
}

function makePdf(text: string) {
  const lines = text.split("\n").flatMap((line) => line.match(/.{1,92}/g) || [""]);
  const pages: string[][] = [];
  for (let index = 0; index < lines.length; index += 48) pages.push(lines.slice(index, index + 48));
  const objects: string[] = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [" + pages.map((_, index) => `${4 + index * 2} 0 R`).join(" ") + "] /Count " + pages.length + " >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
  pages.forEach((page, index) => {
    const content = ["BT", "/F1 10 Tf", "50 760 Td", ...page.map((line, lineIndex) => `${lineIndex ? "0 -15 Td " : ""}(${line.replace(/[\\()]/g, "\\$&")}) Tj`), "ET"].join("\n");
    objects.push(`<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 3 0 R >> >> /MediaBox [0 0 612 792] /Contents ${5 + index * 2} 0 R >>`);
    objects.push(`<< /Length ${Buffer.byteLength(content, "utf8")} >>\nstream\n${content}\nendstream`);
  });
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => { offsets[index + 1] = Buffer.byteLength(pdf, "binary"); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = Buffer.byteLength(pdf, "binary");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n `).join("\n")}\ntrailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return pdf;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;
    const format = req.nextUrl.searchParams.get("format") === "pdf" ? "pdf" : "doc";

    const download = await prisma.download.findUnique({
      where: { token },
      include: {
        document: true,
        order: true,
      },
    });

    if (!download) {
      return NextResponse.json({ error: "Invalid or expired link" }, { status: 404 });
    }

    if (download.order.status !== "PAID") {
      return NextResponse.json({ error: "Order not paid" }, { status: 403 });
    }

    if (download.expiresAt && download.expiresAt < new Date()) {
      return NextResponse.json({ error: "Download link expired" }, { status: 410 });
    }

    // Increment counter
    await prisma.download.update({
      where: { id: download.id },
      data: {
        downloadCount: { increment: 1 },
        lastDownloadedAt: new Date(),
      },
    });

    if (download.document.generatedContent) {
      const body = format === "pdf" ? makePdf(plainText(download.document.generatedContent)) : download.document.generatedContent;
      return new NextResponse(body, {
        headers: {
          "Content-Type": format === "pdf" ? "application/pdf" : "application/msword",
          "Content-Disposition": `attachment; filename="${download.document.slug}.${format === "pdf" ? "pdf" : "doc"}"`,
          "Cache-Control": "private, no-store",
        },
      });
    }
    // Redirect to the actual file (Cloudinary signed URL or storage URL)
    // In production you may want to proxy the file or generate a short-lived signed URL.
    const fileUrl = download.document.fileUrl;

    if (!fileUrl) {
      return NextResponse.json({ error: "File not available" }, { status: 404 });
    }

    // Option A: redirect (simple)
    return NextResponse.redirect(fileUrl);

    // Option B (better): stream the file yourself so the original URL stays private.
    // Uncomment and implement if you store files privately.
    /*
    const res = await fetch(fileUrl);
    const blob = await res.blob();
    return new NextResponse(blob, {
      headers: {
        "Content-Type": res.headers.get("Content-Type") || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${download.document.title}.${download.document.fileFormat.toLowerCase()}"`,
      },
    });
    */
  } catch (error) {
    console.error("[downloads]", error);
    return NextResponse.json({ error: "Download failed" }, { status: 500 });
  }
}
