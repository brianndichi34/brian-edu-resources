"use client";

import { useState } from "react";
import { Download, Printer } from "lucide-react";

type Props = {
  type: "lesson-plan" | "teaching-notes";
  title: string;
  subtitle: string;
  metadata: { label: string; value: string }[];
  sections: { title: string; body: string }[];
};

export function DocumentExportActions({ type, title, subtitle, metadata, sections }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function downloadWord() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/teacher-documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, title, subtitle, metadata, sections }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Could not create the Word document.");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "brian-edu-document"}.docx`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Word export failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div>
        <p className="text-sm font-bold text-slate-900">Document preview is ready</p>
        <p className="text-xs text-slate-500">Download an editable Word copy or print / save this preview as PDF.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => window.print()} className="btn-secondary"><Printer className="mr-2 h-4 w-4" />Print / Save PDF</button>
        <button type="button" onClick={downloadWord} disabled={loading} className="btn-primary"><Download className="mr-2 h-4 w-4" />{loading ? "Preparing Word…" : "Download Word"}</button>
      </div>
      {error && <p role="alert" className="w-full rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
