export const CBC_SOURCES = {
  kicdMaterials: "https://kicd.ac.ke/cbc-materials/",
  kicdJuniorSchool: "https://kicd.ac.ke/cbc-materials/curriculum-designs/junior-school-designs/",
  knecCba: "https://www.knec.ac.ke/competency-based-assessment-cba/",
  knecRegularFramework: "https://www.knec.ac.ke/wp-content/uploads/2021/06/CBA-Age-Based-Regular-Framework.pdf",
} as const;

export const JUNIOR_SCHOOL_LEARNING_AREAS = [
  "English",
  "Kiswahili",
  "Mathematics",
  "Integrated Science",
  "Social Studies",
  "Agriculture",
  "Pre-Technical Studies",
  "Creative Arts and Sports",
  "Christian Religious Education",
  "Islamic Religious Education",
  "Hindu Religious Education",
  "Arabic",
  "French",
  "German",
  "Mandarin",
] as const;

export const GENERATED_RESOURCE_TYPES = [
  { categorySlug: "lesson-plans", label: "Lesson Plan Pack" },
  { categorySlug: "topical-questions", label: "Topical Assessment Pack" },
] as const;

export const GENERATED_GRADES = ["grade-7", "grade-8", "grade-9"] as const;
