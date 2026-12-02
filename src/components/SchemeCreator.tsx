"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CBC_GRADES, CBC_SUBJECTS } from "@/lib/scheme-generator";

const PROGRAMMES = ["Mid-term break", "Holiday", "Examinations", "Games and sports", "Music and drama", "Parents’ day", "Academic clinic", "School trip", "Guidance and counselling", "Custom school programme"];

export function SchemeCreator() {
  const router = useRouter();
  const [grade, setGrade] = useState("Grade 7");
  const [subject, setSubject] = useState("Mathematics");
  const [term, setTerm] = useState("TERM_1");
  const [lessonsPerWeek, setLessonsPerWeek] = useState("5");
  const [schoolName, setSchoolName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [setBook, setSetBook] = useState("");
  const [programmes, setProgrammes] = useState<string[]>([]);
  const [customProgramme, setCustomProgramme] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true); setError("");
    const selectedProgrammes = [...programmes.filter((item) => item !== "Custom school programme"), ...(customProgramme.trim() ? [customProgramme.trim()] : [])];
    const response = await fetch("/api/schemes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ grade, subject, term, lessonsPerWeek: Number(lessonsPerWeek), schoolName, teacherName, setBook, schoolPrograms: selectedProgrammes, phone }) });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) { setError(data.error || "Could not create your scheme. Check your connection and try again."); return; }
    router.push(`/scheme/${data.schemeId}?token=${encodeURIComponent(data.accessToken)}`);
  }
  function toggleProgramme(item: string) { setProgrammes((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]); }
  return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-14"><div className="mb-8"><p className="text-xs font-bold uppercase tracking-[.2em] text-teal-600">Kenyan CBC planner</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">Create a scheme of work</h1><p className="mt-3 max-w-2xl text-slate-600">Choose your grade and learning area, set the school term and programme calendar, then edit a structured CBC draft before paying and downloading it.</p></div><form onSubmit={submit} className="card grid gap-5 p-6 sm:grid-cols-2 sm:p-8"><label className="text-sm font-semibold text-slate-700">Grade<select className="input mt-2" value={grade} onChange={(event) => setGrade(event.target.value)}>{CBC_GRADES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-sm font-semibold text-slate-700">Learning area / subject<select className="input mt-2" value={subject} onChange={(event) => setSubject(event.target.value)}>{CBC_SUBJECTS.map((item) => <option key={item}>{item}</option>)}</select></label><label className="text-sm font-semibold text-slate-700">Term<select className="input mt-2" value={term} onChange={(event) => setTerm(event.target.value)}><option value="TERM_1">Term 1</option><option value="TERM_2">Term 2</option><option value="TERM_3">Term 3</option><option value="FULL_YEAR">Full year</option></select></label><label className="text-sm font-semibold text-slate-700">Lessons per week<input className="input mt-2" type="number" min="1" max="20" value={lessonsPerWeek} onChange={(event) => setLessonsPerWeek(event.target.value)} /></label><label className="text-sm font-semibold text-slate-700">School name <span className="font-normal text-slate-400">(optional)</span><input className="input mt-2" value={schoolName} onChange={(event) => setSchoolName(event.target.value)} placeholder="Your school or institution" /></label><label className="text-sm font-semibold text-slate-700">Teacher name <span className="font-normal text-slate-400">(optional)</span><input className="input mt-2" value={teacherName} onChange={(event) => setTeacherName(event.target.value)} placeholder="Teacher name for the document" /></label><label className="text-sm font-semibold text-slate-700 sm:col-span-2">Set book / main resource <span className="font-normal text-slate-400">(optional)</span><input className="input mt-2" value={setBook} onChange={(event) => setSetBook(event.target.value)} placeholder="KICD curriculum design and approved school resources" /></label><fieldset className="sm:col-span-2"><legend className="text-sm font-semibold text-slate-700">School programmes to include <span className="font-normal text-slate-400">(optional)</span></legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{PROGRAMMES.map((item) => <label key={item} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"><input type="checkbox" checked={programmes.includes(item)} onChange={() => toggleProgramme(item)} />{item}</label>)}</div>{programmes.includes("Custom school programme") && <input className="input mt-3" value={customProgramme} onChange={(event) => setCustomProgramme(event.target.value)} placeholder="Enter another school programme" />}</fieldset><label className="text-sm font-semibold text-slate-700 sm:col-span-2">M-Pesa phone number<input className="input mt-2" required value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="0712 345 678" /><span className="mt-1 block text-xs font-normal text-slate-500">No email is required. We use this number for the STK prompt and your private scheme link.</span></label>{error && <p className="auth-alert auth-alert-error sm:col-span-2">{error}</p>}<button className="btn-primary sm:col-span-2" disabled={loading}>{loading ? "Preparing your CBC scheme…" : "Create editable scheme →"}</button></form><div className="mt-5 grid gap-3 text-sm text-slate-600 sm:grid-cols-3"><p className="rounded-xl bg-teal-50 p-4"><strong className="text-teal-800">1. Build</strong><br />Start with Kenyan CBC planning fields and school programmes.</p><p className="rounded-xl bg-orange-50 p-4"><strong className="text-orange-800">2. Edit</strong><br />Adjust the generated weekly rows.</p><p className="rounded-xl bg-blue-50 p-4"><strong className="text-blue-800">3. Pay & download</strong><br />Use M-Pesa and keep your private link.</p></div></div>;
}
