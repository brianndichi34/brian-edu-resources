"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Eye, Save, Sparkles } from "lucide-react";
import { CBC_GRADES, CBC_SUBJECTS } from "@/lib/scheme-generator";
import { DocumentExportActions } from "@/components/DocumentExportActions";

const STORAGE_KEY = "brian-edu-lesson-plan-draft";

type Draft = {
  school: string;
  teacher: string;
  grade: string;
  subject: string;
  term: string;
  week: string;
  lesson: string;
  duration: string;
  strand: string;
  subStrand: string;
  outcomes: string;
  resources: string;
  activities: string;
  assessment: string;
  reflection: string;
};

const initialDraft: Draft = {
  school: "",
  teacher: "",
  grade: "Grade 7",
  subject: "Mathematics",
  term: "Term 1",
  week: "1",
  lesson: "1",
  duration: "40 minutes",
  strand: "",
  subStrand: "",
  outcomes: "",
  resources: "Learner books, locally available materials and the teacher's guide",
  activities: "Starter: connect the lesson to prior knowledge.\nExplore: learners work in pairs or groups.\nApply: learners complete a practical task and explain their thinking.",
  assessment: "Observation, questioning, learner product and exit ticket",
  reflection: "",
};

export function LessonPlanCreator() {
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [saved, setSaved] = useState(false);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setDraft({ ...initialDraft, ...JSON.parse(stored) });
    } catch { /* keep the clean starter draft */ }
  }, []);

  const update = (key: keyof Draft, value: string) => setDraft((current) => ({ ...current, [key]: value }));
  const save = () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };
  const activities = useMemo(() => draft.activities.split("\n").filter(Boolean), [draft.activities]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-600">Free CBC workspace</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Create a lesson plan</h1><p className="mt-3 max-w-2xl text-slate-600">Build, edit, save and preview a Kenyan CBC lesson plan for free. Payment is only required for a protected download.</p></div>
        <div className="flex gap-2"><button type="button" onClick={save} className="btn-secondary"><Save className="mr-2 h-4 w-4" />{saved ? "Saved" : "Save draft"}</button><button type="button" onClick={() => setPreview(!preview)} className="btn-primary"><Eye className="mr-2 h-4 w-4" />{preview ? "Edit" : "Preview"}</button></div>
      </div>

      {preview ? <div><DocumentExportActions type="lesson-plan" title={`${draft.subject} Lesson Plan - ${draft.grade}`} subtitle={`${draft.school || "School"} · ${draft.term} · Week ${draft.week} · Lesson ${draft.lesson}`} metadata={[
        { label: "School", value: draft.school }, { label: "Teacher", value: draft.teacher }, { label: "Grade", value: draft.grade },
        { label: "Subject", value: draft.subject }, { label: "Term", value: draft.term }, { label: "Week", value: draft.week },
        { label: "Lesson", value: draft.lesson }, { label: "Duration", value: draft.duration }, { label: "Strand", value: draft.strand },
        { label: "Sub-strand", value: draft.subStrand },
      ]} sections={[
        { title: "Specific learning outcomes", body: draft.outcomes },
        { title: "Learning resources", body: draft.resources },
        { title: "Lesson development", body: activities.map((item, index) => `${index + 1}. ${item}`).join("\\n") },
        { title: "Assessment", body: draft.assessment },
        { title: "Teacher reflection", body: draft.reflection },
      ]} /><LessonPlanPreview draft={draft} activities={activities} /></div> : <div className="card grid gap-5 p-5 sm:grid-cols-2 sm:p-8">
        <div className="flex items-center gap-3 rounded-xl bg-blue-50 p-4 sm:col-span-2"><BookOpen className="h-6 w-6 text-blue-700" /><p className="text-sm text-blue-900"><strong>Lesson-plan builder.</strong> Complete the fields below, then switch to preview to review the classroom-ready layout.</p></div>
        {([['school', 'School name', 'e.g. Brian Academy'], ['teacher', 'Teacher name', 'e.g. Brian Ndichi'], ['week', 'Week', '1'], ['lesson', 'Lesson number', '1'], ['duration', 'Duration', '40 minutes'], ['strand', 'Strand', 'Enter the curriculum strand'], ['subStrand', 'Sub-strand', 'Enter the sub-strand']] as [keyof Draft, string, string][]).map(([key, label, placeholder]) => <label key={key} className="text-sm font-semibold text-slate-700">{label}<input className="input mt-2" value={draft[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} /></label>)}
        <label className="text-sm font-semibold text-slate-700">Grade / form<select className="input mt-2" value={draft.grade} onChange={(event) => update("grade", event.target.value)}>{CBC_GRADES.map((grade) => <option key={grade}>{grade}</option>)}</select></label>
        <label className="text-sm font-semibold text-slate-700">Subject<select className="input mt-2" value={draft.subject} onChange={(event) => update("subject", event.target.value)}>{CBC_SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
        <label className="text-sm font-semibold text-slate-700">Term<select className="input mt-2" value={draft.term} onChange={(event) => update("term", event.target.value)}><option>Term 1</option><option>Term 2</option><option>Term 3</option><option>Full year</option></select></label>
        {([['outcomes', 'Specific learning outcomes', 'By the end of the lesson, the learner should…'], ['resources', 'Learning resources', 'Books, apparatus, digital resources…'], ['activities', 'Lesson development and activities', 'Use one line for each activity or phase'], ['assessment', 'Assessment', 'How will you collect evidence of learning?'], ['reflection', 'Teacher reflection', 'What worked and what should change?']] as [keyof Draft, string, string][]).map(([key, label, placeholder]) => <label key={key} className="text-sm font-semibold text-slate-700 sm:col-span-2">{label}<textarea className="input mt-2 min-h-24" value={draft[key]} onChange={(event) => update(key, event.target.value)} placeholder={placeholder} /></label>)}
        <button type="button" onClick={() => setPreview(true)} className="btn-primary sm:col-span-2"><Sparkles className="mr-2 h-4 w-4" />Generate structured preview</button>
      </div>}
      <p className="mt-4 text-center text-xs text-slate-500">Creation, editing and preview are free. Download pricing is controlled by the administrator.</p>
    </div>
  );
}

function LessonPlanPreview({ draft, activities }: { draft: Draft; activities: string[] }) {
  return <article className="teacher-document-preview rounded-xl border border-slate-300 bg-white p-6 shadow-sm sm:p-10"><div className="border-b-2 border-blue-700 pb-5 text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-blue-700">BRIAN EDU RESOURCES · CBC LESSON PLAN</p><h2 className="mt-3 text-2xl font-extrabold text-slate-900">{draft.subject} — {draft.grade}</h2><p className="mt-2 text-sm text-slate-500">{draft.school || "School name"} · {draft.term} · Week {draft.week} · Lesson {draft.lesson}</p></div><div className="mt-6 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-3"><p><strong>Teacher:</strong> {draft.teacher || "Not entered"}</p><p><strong>Duration:</strong> {draft.duration}</p><p><strong>Strand:</strong> {draft.strand || "Not entered"}</p><p><strong>Sub-strand:</strong> {draft.subStrand || "Not entered"}</p></div><PreviewBlock title="Specific learning outcomes" text={draft.outcomes || "Add the intended learning outcomes in edit mode."} /><PreviewBlock title="Learning resources" text={draft.resources} /><section className="mt-6"><h3 className="border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">Lesson development</h3><ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-700">{activities.map((activity) => <li key={activity}>{activity}</li>)}</ol></section><PreviewBlock title="Assessment" text={draft.assessment} /><PreviewBlock title="Teacher reflection" text={draft.reflection || "Complete after the lesson."} /></article>;
}

function PreviewBlock({ title, text }: { title: string; text: string }) { return <section className="mt-6"><h3 className="border-b border-slate-200 pb-2 text-lg font-bold text-slate-900">{title}</h3><p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">{text}</p></section>; }
