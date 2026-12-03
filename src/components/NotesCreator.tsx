"use client";

import { useEffect, useState } from "react";
import { Eye, FileText, Save, Sparkles } from "lucide-react";
import { CBC_GRADES, CBC_SUBJECTS } from "@/lib/scheme-generator";
import { DocumentExportActions } from "@/components/DocumentExportActions";

const STORAGE_KEY = "brian-edu-notes-draft";
const initialDraft = { title: "", grade: "Grade 7", subject: "Mathematics", topic: "", objectives: "", introduction: "", explanation: "", examples: "", activities: "", questions: "", answers: "" };
type Draft = typeof initialDraft;

export function NotesCreator() {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { const stored = window.localStorage.getItem(STORAGE_KEY); if (stored) setDraft({ ...initialDraft, ...JSON.parse(stored) }); } catch { /* keep starter */ } }, []);
  const update = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const save = () => { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft)); setSaved(true); window.setTimeout(() => setSaved(false), 2200); };
  const fields: [keyof Draft, string, string][] = [['title', 'Resource title', 'e.g. Fractions and Decimals'], ['topic', 'Topic / sub-topic', 'Enter the strand, topic or sub-topic'], ['objectives', 'Learning objectives', 'Learners should be able to…'], ['introduction', 'Topic introduction', 'Introduce the concept in a Kenyan classroom context.'], ['explanation', 'Detailed explanation', 'Add clear explanations, definitions and key ideas.'], ['examples', 'Worked examples', 'Add examples, diagrams or teacher demonstrations.'], ['activities', 'Learner activities', 'Add practice, group work and application tasks.'], ['questions', 'Revision questions', 'Add questions for independent practice.'], ['answers', 'Answers / marking guide', 'Add suggested answers or a marking guide.']];
  return <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12"><div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-600">Free CBC workspace</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Generate teaching notes</h1><p className="mt-3 max-w-2xl text-slate-600">Create, edit and preview structured teaching notes for free. Save your draft and pay only when you need a protected download.</p></div><div className="flex gap-2"><button type="button" onClick={save} className="btn-secondary"><Save className="mr-2 h-4 w-4" />{saved ? "Saved" : "Save draft"}</button><button type="button" onClick={() => setPreview(!preview)} className="btn-primary"><Eye className="mr-2 h-4 w-4" />{preview ? "Edit" : "Preview"}</button></div></div>{preview ? <div><DocumentExportActions type="teaching-notes" title={draft.title || `${draft.subject} Teaching Notes`} subtitle={`${draft.grade} · ${draft.subject} · ${draft.topic || "Teaching resource"}`} metadata={[
        { label: "Grade", value: draft.grade }, { label: "Subject", value: draft.subject }, { label: "Topic", value: draft.topic },
      ]} sections={[
        { title: "Learning objectives", body: draft.objectives },
        { title: "Topic introduction", body: draft.introduction },
        { title: "Detailed explanation", body: draft.explanation },
        { title: "Worked examples", body: draft.examples },
        { title: "Learner activities", body: draft.activities },
        { title: "Revision questions", body: draft.questions },
        { title: "Answers / marking guide", body: draft.answers },
      ]} /><NotesPreview draft={draft} /></div> : <div className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-8"><div className="flex items-center gap-3 rounded-xl bg-orange-50 p-4 sm:col-span-2"><FileText className="h-6 w-6 text-orange-700" /><p className="text-sm text-orange-950"><strong>Teaching-notes builder.</strong> Add a topic, explain it clearly, then preview a professional teacher resource.</p></div><label className="text-sm font-semibold text-slate-700">Grade / form<select className="input mt-2" value={draft.grade} onChange={(event) => update("grade", event.target.value)}>{CBC_GRADES.map((grade) => <option key={grade}>{grade}</option>)}</select></label><label className="text-sm font-semibold text-slate-700">Subject<select className="input mt-2" value={draft.subject} onChange={(event) => update("subject", event.target.value)}>{CBC_SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select></label>{fields.map(([key, label, placeholder]) => <label key={key} className="text-sm font-semibold text-slate-700 sm:col-span-2">{label}<textarea className="input mt-2 min-h-24" value={draft[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} /></label>)}<button type="button" onClick={() => setPreview(true)} className="btn-primary sm:col-span-2"><Sparkles className="mr-2 h-4 w-4" />Generate structured preview</button></div>}<p className="mt-4 text-center text-xs text-slate-500">Creation, editing and preview are free. Download pricing is controlled by the administrator.</p></div>;
}

function NotesPreview({ draft }: { draft: Draft }) { const sections: [string, string][] = [['Learning objectives', draft.objectives], ['Topic introduction', draft.introduction], ['Detailed explanation', draft.explanation], ['Worked examples', draft.examples], ['Learner activities', draft.activities], ['Revision questions', draft.questions], ['Answers / marking guide', draft.answers]]; return <article className="teacher-document-preview rounded-xl border border-slate-300 bg-white p-6 shadow-sm sm:p-10"><div className="border-b-2 border-orange-600 pb-5 text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-orange-700">BRIAN EDU RESOURCES · CBC TEACHING NOTES</p><h2 className="mt-3 text-2xl font-extrabold text-slate-900">{draft.title || `${draft.subject} teaching notes`}</h2><p className="mt-2 text-sm text-slate-500">{draft.grade} · {draft.subject} · {draft.topic || "Topic to be confirmed"}</p></div>{sections.map(([title, text]) => <section key={title} className="mt-6"><h3 className="border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">{title}</h3><p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{text || "Add this section in edit mode."}</p></section>)}</article>; }
