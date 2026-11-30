import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const CATEGORIES = [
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
];

const GRADES = [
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
];

const SUBJECTS = [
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
];

async function main() {
  console.log("Seeding BRIAN EDU RESOURCES...");

  // Categories
  for (const c of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sortOrder: c.sortOrder },
      create: { ...c, isActive: true },
    });
  }
  console.log(`✓ ${CATEGORIES.length} categories`);

  // Grades
  for (const g of GRADES) {
    await prisma.grade.upsert({
      where: { slug: g.slug },
      update: { name: g.name, sortOrder: g.sortOrder },
      create: { ...g, isActive: true },
    });
  }
  console.log(`✓ ${GRADES.length} grades`);

  // Subjects
  for (const name of SUBJECTS) {
    const slug = name
      .toLowerCase()
      .replace(/[()]/g, "")
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    await prisma.subject.upsert({
      where: { slug },
      update: { name },
      create: { name, slug, isActive: true },
    });
  }
  console.log(`✓ ${SUBJECTS.length} subjects`);

  // Admin user
  const adminEmail = process.env.ADMIN_EMAIL || "admin@brianeduresources.co.ke";
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const hashed = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: Role.ADMIN, password: hashed },
    create: {
      email: adminEmail,
      name: "Platform Admin",
      password: hashed,
      role: Role.ADMIN,
    },
  });
  console.log(`✓ Admin user: ${adminEmail}`);

  // Site settings
  const settings = [
    { key: "site_name", value: "BRIAN EDU RESOURCES" },
    { key: "whatsapp_number", value: "254700000000" },
    { key: "support_email", value: "support@brianeduresources.co.ke" },
    { key: "mpesa_paybill_note", value: "Pay via STK Push or Send Money after order" },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }
  console.log("✓ Site settings");

  console.log("\nSeed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
