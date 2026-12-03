import { Term } from "@prisma/client";

export const CBC_GRADES = ["PP1", "PP2", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"] as const;
export const CBC_SUBJECTS = [
  "English", "Kiswahili", "Mathematics", "Integrated Science", "Science and Technology",
  "Social Studies", "Agriculture", "Pre-Technical Studies", "Creative Arts and Sports",
  "Christian Religious Education", "Islamic Religious Education", "Home Science", "Business Studies",
  "Computer Studies", "Health Education", "Indigenous Language", "French", "German", "Arabic",
] as const;

const esc = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
const termLabel = (term: Term) => term === "FULL_YEAR" ? "Full Year" : term.replace("TERM_", "Term ");

export type SchoolProgramme = { name: string; week: number; days: number };
export type SchemeTopic = { strand: string; subStrand: string; topic?: string };
export type SchemeBreak = { week: number; name: string; days: number };

function textbookPageFor(topic: string, textbookToc?: string) {
  if (!textbookToc) return "";
  const match = textbookToc.split("\n").map((line) => line.trim()).filter(Boolean).find((line) => {
    const title = line.split(/[|,\t;]/)[0]?.trim().toLowerCase();
    return title && topic.toLowerCase().includes(title);
  });
  if (!match) return "";
  const page = match.match(/(?:page|pp?\.?|pages?)\s*[:.]?\s*(\d+(?:\s*[-–]\s*\d+)?)/i) || match.match(/[|,\t;]\s*(\d+(?:\s*[-–]\s*\d+)?)\s*$/);
  return page?.[1] ? ` · textbook pp. ${page[1]}` : "";
}

export function buildSchemeContent(input: {
  grade: string;
  subject: string;
  term: Term;
  lessonsPerWeek: number;
  schoolName?: string;
  setBook?: string;
  curriculumStart?: string;
  curriculumEnd?: string;
  textbookToc?: string;
  teacherName?: string;
  schoolPrograms?: SchoolProgramme[];
  topics: SchemeTopic[];
  breaks?: SchemeBreak[];
}) {
  const weeks = input.term === "FULL_YEAR" ? 39 : 13;
  const breakWeeks = new Set((input.breaks || []).map((item) => item.week));
  const teachingWeeks = Array.from({ length: weeks }, (_, index) => index + 1).filter((week) => !breakWeeks.has(week));
  const rows = Array.from({ length: weeks }, (_, index) => {
    const week = index + 1;
    const breakItem = input.breaks?.find((item) => item.week === week);
    if (breakItem) {
      return `<tr class="break-row"><td>${week}</td><td colspan="6"><strong>${esc(breakItem.name)}</strong><br/><small>${breakItem.days} day${breakItem.days === 1 ? "" : "s"} · No regular lessons scheduled</small></td></tr>`;
    }
    const teachingIndex = teachingWeeks.indexOf(week);
    const topicIndex = Math.min(input.topics.length - 1, Math.floor(teachingIndex * input.topics.length / Math.max(1, teachingWeeks.length)));
    const topic = input.topics[topicIndex];
    const programme = input.schoolPrograms?.find((item) => item.week === week);
    const topicName = topic.topic || topic.subStrand;
    const programmeLabel = programme ? `<strong>${esc(programme.name)}</strong><br/><small>Week ${programme.week} · ${programme.days} day${programme.days === 1 ? "" : "s"}</small><br/>` : "";
    const programmeNote = programme ? ` School programme: ${esc(programme.name)} (${programme.days} days).` : "";
    const pageReference = textbookPageFor(topicName, input.textbookToc);
    return `<tr><td>${week}</td><td>${programmeLabel}${esc(topic.strand)}</td><td>${esc(topic.subStrand)}${topic.topic ? `<br/><strong>Topic:</strong> ${esc(topic.topic)}` : ""}</td><td>By the end of the week, the learner should explain and apply key ideas related to ${esc(topicName)} in ${esc(input.subject)}.</td><td>${input.lessonsPerWeek} lessons: introduce the concept; model or demonstrate; guided practice; collaborative learner activity; independent application and reflection.${programmeNote}</td><td>${esc(input.setBook || "Current KICD curriculum design, learner book and locally available materials")}${pageReference ? `<br/><small>${esc(pageReference)}</small>` : ""}</td><td>Oral questions, observation checklist, learner task and short formative assessment linked to ${esc(topicName)}.</td></tr>`;
  }).join("");
  const programmeSummary = input.schoolPrograms?.length ? `<ul>${input.schoolPrograms.map((item) => `<li><strong>${esc(item.name)}</strong> — Week ${item.week}, ${item.days} day${item.days === 1 ? "" : "s"}</li>`).join("")}</ul>` : "";
  const breakSummary = input.breaks?.length ? `<p><strong>Term interruptions:</strong></p><ul>${input.breaks.map((item) => `<li>${esc(item.name)} — Week ${item.week}, ${item.days} day${item.days === 1 ? "" : "s"}</li>`).join("")}</ul>` : "";
  const topicSummary = `<p><strong>Topics covered:</strong> ${input.topics.map((item) => esc(item.topic || item.subStrand)).join("; ")}</p>`;
  const rangeSummary = input.curriculumStart ? `<p><strong>Curriculum range:</strong> ${esc(input.curriculumStart)}${input.curriculumEnd && input.curriculumEnd !== input.curriculumStart ? ` → ${esc(input.curriculumEnd)}` : ""}</p>` : "";
  const tocSummary = input.textbookToc ? `<p class="note"><strong>Textbook page map:</strong> uploaded table of contents used where a topic match was found. Check page references against the edition in use.</p>` : "";
  return `<article class="cbc-scheme"><h1>${esc(input.subject)} Scheme of Work</h1><p><strong>Grade:</strong> ${esc(input.grade)} &nbsp; <strong>Term:</strong> ${termLabel(input.term)} &nbsp; <strong>Lessons per week:</strong> ${input.lessonsPerWeek}</p>${input.schoolName ? `<p><strong>School:</strong> ${esc(input.schoolName)}</p>` : ""}${input.teacherName ? `<p><strong>Teacher:</strong> ${esc(input.teacherName)}</p>` : ""}${rangeSummary}${topicSummary}${breakSummary}${input.schoolPrograms?.length ? `<p><strong>School calendar programme schedule:</strong></p>${programmeSummary}` : ""}${tocSummary}<p class="note">Teacher-editable CBC planning draft. Topics and sub-topics are distributed across teaching weeks, excluding listed breaks. Verify exact learning outcomes against the current KICD curriculum design before classroom use.</p><table><thead><tr><th>Week</th><th>Strand</th><th>Sub-strand / topic</th><th>Specific learning outcomes</th><th>Learning experiences</th><th>Resources</th><th>Assessment</th></tr></thead><tbody>${rows}</tbody></table></article>`;
}
