import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await params;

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
      return new NextResponse(download.document.generatedContent, {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Content-Disposition": `attachment; filename="${download.document.slug}.html"`,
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
