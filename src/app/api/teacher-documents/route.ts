import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import htmlToDocx from "html-to-docx";

const inputSchema = z.object({
  type: z.enum(["lesson-plan", "teaching-notes"]),
  title: z.string().trim().min(3).max(180),
  subtitle: z.string().trim().max(300),
  metadata: z.array(z.object({ label: z.string().max(80), value: z.string().max(300) })).max(20),
  sections: z.array(z.object({ title: z.string().trim().min(1).max(160), body: z.string().max(30000) })).min(1).max(30),
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char] || char));
}

export async function POST(req: NextRequest) {
  const parsed = inputSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: "The document details are incomplete. Review the preview and try again." }, { status: 400 });
  }

  try {
    const data = parsed.data;
    const accent = data.type === "lesson-plan" ? "#1d4ed8" : "#ea580c";
    const metadata = data.metadata.map((item) =>
      `<p><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.value || "Not entered")}</p>`
    ).join("");
    const sections = data.sections.map((section) =>
      `<h2>${escapeHtml(section.title)}</h2><p>${escapeHtml(section.body || "Not provided").replace(/\r?\n/g, "<br/>")}</p>`
    ).join("");
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(data.title)}</title><style>
      @page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;color:#1e293b;font-size:10.5pt;line-height:1.55}
      .brand{text-align:center;color:${accent};font-size:9pt;font-weight:bold;letter-spacing:1.5px;border-bottom:2px solid ${accent};padding-bottom:14px}
      h1{text-align:center;font-size:20pt;margin:18px 0 5px;color:#0f172a} .subtitle{text-align:center;color:#64748b;margin:0 0 18px}
      .meta{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;background:#f8fafc;border:1px solid #e2e8f0;padding:12px;margin:18px 0}
      .meta p{margin:2px 0;font-size:9.5pt}h2{font-size:13pt;color:${accent};border-bottom:1px solid #cbd5e1;padding-bottom:5px;margin:20px 0 8px}
      p{white-space:normal;margin:7px 0}footer{margin-top:30px;text-align:center;color:#94a3b8;font-size:8pt}
    </style></head><body><div class="brand">BRIAN EDU RESOURCES · KENYAN CBC TEACHING DOCUMENT</div>
    <h1>${escapeHtml(data.title)}</h1><p class="subtitle">${escapeHtml(data.subtitle)}</p><div class="meta">${metadata}</div>
    ${sections}<footer>Teacher-prepared document · Review curriculum references and adapt to your learners</footer></body></html>`;

    const buffer = await htmlToDocx(html, undefined, {
      pageSize: { width: 11906, height: 16838 },
      margins: { top: 900, right: 900, bottom: 900, left: 900 },
      title: data.title,
      subject: data.type === "lesson-plan" ? "CBC Lesson Plan" : "CBC Teaching Notes",
      creator: "BRIAN EDU RESOURCES",
      lastModifiedBy: "BRIAN EDU RESOURCES",
      font: "Arial",
      fontSize: 21,
      lang: "en-KE",
    });
    const filename = data.title.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "brian-edu-document";
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}.docx"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[teacher-documents/export]", error);
    return NextResponse.json({ error: "The Word document could not be generated. Please try again." }, { status: 500 });
  }
}
