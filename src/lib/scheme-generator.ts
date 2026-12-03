import { Term } from "@prisma/client";

export const CBC_GRADES = ["PP1", "PP2", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10"] as const;
export const CBC_SUBJECTS = [
  "English", "Kiswahili", "Mathematics", "Integrated Science", "Science and Technology",
  "Social Studies", "Agriculture", "Pre-Technical Studies", "Creative Arts and Sports",
  "Christian Religious Education", "Islamic Religious Education", "Home Science", "Business Studies",
  "Computer Studies", "Health Education", "French", "German", "Arabic",
] as const;

const esc = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char] || char));
const termLabel = (term: Term) => term === "FULL_YEAR" ? "Full Year" : term.replace("TERM_", "Term ");

export type SchoolProgramme = { name: string; week: number; days: number };

export function buildSchemeContent(input: { grade: string; subject: string; term: Term; lessonsPerWeek: number; schoolName?: string; setBook?: string; teacherName?: string; schoolPrograms?: SchoolProgramme[] }) {
  const weeks = input.term === "FULL_YEAR" ? 39 : 13;
  const rows = Array.from({ length: weeks }, (_, index) => {
    const week = index + 1;
    const strand = `${input.subject} strand ${((index % 6) + 1)}`;
    const subStrand = `Sub-strand ${((index % 4) + 1)}: guided classroom application`;
    const programme = input.schoolPrograms?.find((item) => item.week === week);
    const programmeLabel = programme ? `<strong>${esc(programme.name)}</strong><br /><small>Week ${programme.week} · ${programme.days} day${programme.days === 1 ? "" : "s"}</small><br />` : "";
    const programmeNote = programme ? ` School programme: ${esc(programme.name)} scheduled for Week ${programme.week} (${programme.days} day${programme.days === 1 ? "" : "s"}).` : "";
    return `<tr><td>${week}</td><td>${programmeLabel}${strand}</td><td>${subStrand}</td><td>By the end of the week, the learner should demonstrate relevant CBC knowledge, skills, values and competency in ${esc(input.subject)}.</td><td>Interactive discussion; demonstration; pair or group task; learner practice; reflection.${programmeNote}</td><td>${esc(input.setBook || "KICD curriculum design and approved school resources")}</td><td>Observation checklist, oral questions, learner task and short formative assessment.</td></tr>`;
  }).join("");
  const programmeSummary = input.schoolPrograms?.length ? `<ul>${input.schoolPrograms.map((item) => `<li><strong>${esc(item.name)}</strong> — Week ${item.week}, ${item.days} day${item.days === 1 ? "" : "s"}</li>`).join("")}</ul>` : "";
  return `<article class="cbc-scheme"><h1>${esc(input.subject)} Scheme of Work</h1><p><strong>Grade:</strong> ${esc(input.grade)} &nbsp; <strong>Term:</strong> ${termLabel(input.term)} &nbsp; <strong>Lessons per week:</strong> ${input.lessonsPerWeek}</p>${input.schoolName ? `<p><strong>School:</strong> ${esc(input.schoolName)}</p>` : ""}${input.teacherName ? `<p><strong>Teacher:</strong> ${esc(input.teacherName)}</p>` : ""}${input.schoolPrograms?.length ? `<p><strong>School calendar programme schedule:</strong></p>${programmeSummary}` : ""}<p class="note">CBC planning draft. Confirm strands and sub-strands against the current KICD curriculum design and your school calendar before classroom use.</p><table><thead><tr><th>Week</th><th>Strand / programme</th><th>Sub-strand</th><th>Specific learning outcomes</th><th>Learning experiences</th><th>Resources</th><th>Assessment</th></tr></thead><tbody>${rows}</tbody></table></article>`;
}
