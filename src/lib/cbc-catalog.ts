export type SourceTrust = "official" | "supplementary" | "unverified";

export const CBC_SOURCES = {
  kicdMaterials: "https://kicd.ac.ke/cbc-materials/",
  kicdJuniorSchool: "https://kicd.ac.ke/cbc-materials/curriculum-designs/junior-school-designs/",
  kenyaEducationCloud: "https://kec.ac.ke/",
  ministryEducation: "https://education.go.ke/",
  knec: "https://knec.ac.ke/",
  tsc: "https://tsc.go.ke/",
  teacherCoKe: "https://teacher.co.ke/cbc-resources/",
  kenyaplex: "https://www.kenyaplex.com/schemes-of-work/",
  educationNewsHub: "https://educationnewshub.co.ke/category/teachers-resources/",
  zeraki: "https://www.zeraki.app/zeraki-learning",
} as const;

export const CBC_SOURCE_REGISTRY: Array<{ name: string; url: string; trust: SourceTrust; role: string; checked: string }> = [
  { name: "KICD", url: CBC_SOURCES.kicdMaterials, trust: "official", role: "Curriculum designs, approved materials and CBC/CBE guidance", checked: "Verified on the official KICD domain" },
  { name: "Kenya Education Cloud", url: CBC_SOURCES.kenyaEducationCloud, trust: "official", role: "KICD-hosted digital lessons, e-books and teacher resources", checked: "Verified on KEC/KICD pages" },
  { name: "Ministry of Education", url: CBC_SOURCES.ministryEducation, trust: "official", role: "Policy, implementation guidelines and education notices", checked: "Verified on the official Ministry domain" },
  { name: "KNEC", url: CBC_SOURCES.knec, trust: "official", role: "Assessment frameworks, CBA notices and examinations", checked: "Verified on the official KNEC domain" },
  { name: "TSC / T-Learn", url: CBC_SOURCES.tsc, trust: "official", role: "Teacher professional development and pedagogy", checked: "Verified on the official TSC domain" },
  { name: "Teacher.co.ke", url: CBC_SOURCES.teacherCoKe, trust: "supplementary", role: "Third-party notes, schemes, lesson plans and assessments", checked: "Use only after teacher review" },
  { name: "Kenyaplex", url: CBC_SOURCES.kenyaplex, trust: "supplementary", role: "Commercial notes, schemes, exams and revision resources", checked: "Commercial source; verify licensing and alignment" },
  { name: "Education News Hub", url: CBC_SOURCES.educationNewsHub, trust: "supplementary", role: "Third-party teacher resources and worksheets", checked: "Review provenance and permissions" },
  { name: "Zeraki Learning", url: CBC_SOURCES.zeraki, trust: "supplementary", role: "Commercial digital learning and assessment tools", checked: "External product; verify curriculum fit" },
  { name: "Elimu News", url: "https://elimunews.co.ke", trust: "unverified", role: "Not used as a trusted source until the domain is reachable", checked: "Unreachable during source verification" },
];

export const JUNIOR_SCHOOL_LEARNING_AREAS = [
  "English", "Kiswahili", "Mathematics", "Integrated Science", "Social Studies", "Agriculture",
  "Pre-Technical Studies", "Creative Arts and Sports", "Christian Religious Education",
  "Islamic Religious Education", "Hindu Religious Education", "Arabic", "French", "German", "Mandarin",
] as const;

export type ReferenceBook = { title: string; publisher: string; levels: string; note: string };

const COMMON_NOTE = "Reference suggestion only. Confirm the current KICD approved-material list, edition and school policy before classroom use.";
const series = (title: string, publisher: string, levels = "PP1–Grade 9"): ReferenceBook => ({ title, publisher, levels, note: COMMON_NOTE });

export const REFERENCE_BOOKS_BY_SUBJECT: Record<string, ReferenceBook[]> = {
  English: [series("New Primary English", "Oxford / East Africa", "PP1–Grade 6"), series("Spotlight English", "Longhorn", "Grade 1–9"), series("Excelling in English", "Moran", "Grade 4–9")],
  Kiswahili: [series("Msingi wa Kiswahili", "Oxford / East Africa", "Grade 1–6"), series("Kiswahili Fasaha", "Longhorn", "Grade 1–9"), series("Kiswahili Kitukuzwe", "Moran", "Grade 4–9")],
  Mathematics: [series("New Progressive Primary Mathematics", "Oxford / East Africa", "Grade 1–6"), series("Spotlight Mathematics", "Longhorn", "Grade 1–9"), series("Secondary Mathematics", "KLB", "Grade 7–9")],
  "Integrated Science": [series("New Primary Science", "Oxford / East Africa", "Grade 1–6"), series("Spotlight Integrated Science", "Longhorn", "Grade 7–9"), series("Science in Action", "Moran", "Grade 4–9")],
  "Social Studies": [series("New Primary Social Studies", "Oxford / East Africa", "Grade 1–6"), series("Spotlight Social Studies", "Longhorn", "Grade 4–9"), series("Social Studies Learner's Book", "KLB", "Grade 7–9")],
  Agriculture: [series("Primary Agriculture", "Oxford / East Africa", "Grade 4–6"), series("Spotlight Agriculture", "Longhorn", "Grade 7–9"), series("Agriculture Learner's Book", "KLB", "Grade 7–9")],
  "Pre-Technical Studies": [series("Pre-Technical Studies", "KLB", "Grade 7–9"), series("Spotlight Pre-Technical Studies", "Longhorn", "Grade 7–9"), series("Technical Studies Reference", "Moran", "Grade 7–9")],
  "Creative Arts and Sports": [series("Creative Arts and Sports", "KLB", "Grade 7–9"), series("Spotlight Creative Arts and Sports", "Longhorn", "Grade 7–9"), series("Primary Creative Activities", "Oxford / East Africa", "Grade 1–6")],
  "Christian Religious Education": [series("CRE Learner's Book", "KLB", "Grade 4–9"), series("Spotlight CRE", "Longhorn", "Grade 4–9"), series("New Primary CRE", "Oxford / East Africa", "Grade 1–6")],
  "Islamic Religious Education": [series("IRE Learner's Book", "KLB", "Grade 4–9"), series("Spotlight IRE", "Longhorn", "Grade 4–9"), series("Primary Islamic Religious Education", "Oxford / East Africa", "Grade 1–6")],
  "Hindu Religious Education": [series("Hindu Religious Education Learner's Book", "KLB", "Grade 4–9"), series("HRE Teacher Reference", "Moran", "Grade 4–9")],
  Arabic: [series("Arabic for Schools", "Oxford / East Africa", "Grade 1–9"), series("Spotlight Arabic", "Longhorn", "Grade 4–9")],
  French: [series("Français pour les écoles", "Oxford / East Africa", "Grade 4–9"), series("Spotlight French", "Longhorn", "Grade 4–9")],
  German: [series("Deutsch für Schulen", "Oxford / East Africa", "Grade 4–9"), series("German for Kenyan Schools", "Moran", "Grade 7–9")],
  Mandarin: [series("Mandarin for Schools", "Oxford / East Africa", "Grade 4–9"), series("Chinese Language Basics", "Moran", "Grade 7–9")],
};

export const AUTOMATION_FEATURES = [
  "CBC grade and learning-area matching", "KICD source-link governance", "KNEC assessment-reference prompts", "School calendar programme scheduling", "Week and exact-day break placement", "Auto-generated weekly outcomes", "Learner-centred activity suggestions", "Competency and value prompts", "Formative assessment suggestions", "Differentiation prompts", "Inclusive education reminders", "Key inquiry question prompts", "Teacher and school metadata", "Set-book/reference selector", "Private draft links", "Free editable previews", "Three-page preview workflow", "Protected Word export", "Protected PDF export", "M-Pesa STK checkout", "Send Money fallback", "Automatic paid-state reconciliation", "Download-centre history", "Download-count tracking", "Receipt generation", "Admin transaction oversight", "Admin material refresh", "Grade-selective generation", "Source trust labels", "Kenya-time dashboard greetings",
] as const;

export const ADVANCED_AUTOMATIONS = [
  "Automatic document cover page", "Term-at-a-glance summary", "Curriculum coverage tracker", "Topic-to-week balancing", "Break-aware week redistribution", "Competency and value rotation", "Cross-curricular connection prompts", "Differentiation level suggestions", "Inclusive-learning adaptation prompts", "Resource and material checklist", "Assessment-evidence rotation", "Teacher reflection prompts", "Learner-support notes", "Page-reference matching", "Repeat table headers on every page", "Alternating table-row readability", "Break-row visual highlighting", "A4 landscape Word layout", "Editable Word paragraph structure", "Print-to-PDF layout mode", "Browser preview zoom mode", "Draft autosave protection", "Undo-friendly content editing", "Clean filename generation", "Download format guidance", "Export metadata and language tags", "Footer and page-number branding", "Source and edition disclaimer", "Document quality checklist",
] as const;

export const GENERATED_RESOURCE_TYPES = [
  { categorySlug: "lesson-plans", label: "Lesson Plan Pack" },
  { categorySlug: "topical-questions", label: "Topical Assessment Pack" },
] as const;

export const GENERATED_GRADES = ["grade-7", "grade-8", "grade-9"] as const;
