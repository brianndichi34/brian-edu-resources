import type { PrismaClient } from "@prisma/client";
import { slugify } from "@/lib/utils";

export const RESOURCE_CATEGORIES = [
  { name: "Schemes of Work", slug: "schemes-of-work", sortOrder: 1 },
  { name: "Lesson Plans", slug: "lesson-plans", sortOrder: 2 },
  { name: "Records of Work", slug: "records-of-work", sortOrder: 3 },
  { name: "Teachers' Notes", slug: "teachers-notes", sortOrder: 4 },
  { name: "Complete Notes (Full Year)", slug: "complete-notes", sortOrder: 5 },
  { name: "Termly Notes", slug: "termly-notes", sortOrder: 6 },
  { name: "Term Examinations", slug: "term-examinations", sortOrder: 7 },
  { name: "Holiday Assignments", slug: "holiday-assignments", sortOrder: 8 },
  { name: "Topical Questions", slug: "topical-questions", sortOrder: 9 },
  { name: "Revision Materials", slug: "revision-materials", sortOrder: 10 },
  { name: "Teaching and Learning Resources", slug: "teaching-learning-resources", sortOrder: 11 },
] as const;

export const RESOURCE_GRADES = [
  { name: "PP1", slug: "pp1", sortOrder: 1 },
  { name: "PP2", slug: "pp2", sortOrder: 2 },
  { name: "Grade 1", slug: "grade-1", sortOrder: 3 },
  { name: "Grade 2", slug: "grade-2", sortOrder: 4 },
  { name: "Grade 3", slug: "grade-3", sortOrder: 5 },
  { name: "Grade 4", slug: "grade-4", sortOrder: 6 },
  { name: "Grade 5", slug: "grade-5", sortOrder: 7 },
  { name: "Grade 6", slug: "grade-6", sortOrder: 8 },
  { name: "Grade 7", slug: "grade-7", sortOrder: 9 },
  { name: "Grade 8", slug: "grade-8", sortOrder: 10 },
  { name: "Grade 9", slug: "grade-9", sortOrder: 11 },
  { name: "Grade 10", slug: "grade-10", sortOrder: 12 },
  { name: "Diploma in Teacher Education (DTE)", slug: "dte", sortOrder: 13 },
] as const;

export const RESOURCE_LEARNING_AREAS = [
  "Mathematics",
  "English",
  "Kiswahili",
  "Science and Technology",
  "Social Studies",
  "Creative Arts",
  "Physical Education",
  "Religious Education (CRE)",
  "Religious Education (IRE)",
  "Agriculture",
  "Home Science",
  "Business Studies",
  "Computer Studies",
  "Integrated Science",
  "Pre-Technical Studies",
  "Health Education",
  "All Subjects",
] as const;

/**
 * Creates the reference records needed by publishing and generation without
 * touching users, documents, payments, or other business data. Safe to call
 * on every admin page load, cron run, or deployment bootstrap.
 */
export async function ensureResourceCatalog(prisma: PrismaClient) {
  await Promise.all([
    ...RESOURCE_CATEGORIES.map((category) => prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: category.sortOrder, isActive: true },
      create: { ...category, isActive: true },
    })),
    ...RESOURCE_GRADES.map((grade) => prisma.grade.upsert({
      where: { slug: grade.slug },
      update: { name: grade.name, sortOrder: grade.sortOrder, isActive: true },
      create: { ...grade, isActive: true },
    })),
    ...RESOURCE_LEARNING_AREAS.map((name) => {
      const slug = slugify(name);
      return prisma.subject.upsert({
        where: { slug },
        update: { name, isActive: true },
        create: { name, slug, isActive: true },
      });
    }),
  ]);
}
