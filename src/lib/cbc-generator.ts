import { PrismaClient, ResourceOrigin, Term } from "@prisma/client";
import { CBC_SOURCES, GENERATED_GRADES, GENERATED_RESOURCE_TYPES, JUNIOR_SCHOOL_LEARNING_AREAS } from "@/lib/cbc-catalog";
import { ensureResourceCatalog } from "@/lib/catalog";
import { slugify } from "@/lib/utils";

const CBA_COMPETENCIES = [
  "Communication and collaboration",
  "Critical thinking and problem solving",
  "Creativity and imagination",
  "Self-efficacy",
  "Citizenship",
  "Digital literacy",
  "Learning to learn",
];

function buildDraft(params: { grade: string; subject: string; type: string; year: number }) {
  const isAssessment = params.type === "Topical Assessment Pack";
  const title = `${params.grade} ${params.subject} ${params.type} — CBC-aligned ${params.year}`;
  const activities = isAssessment
    ? [
        "Diagnostic prompt: ask learners to explain what they already know about the topic.",
        "Application task: give a familiar Kenyan home, school, or community context and require a worked response.",
        "Collaborative task: learners compare methods, evidence, or interpretations in pairs or groups.",
        "Reflection: learners identify one improvement they would make after feedback.",
      ]
    : [
        "Starter: connect the lesson to learners’ prior experience and local context.",
        "Explore: use pair or group work so learners investigate, discuss, and record evidence.",
        "Apply: give a practical task that requires the learner to use the target knowledge or skill.",
        "Assess: collect an observable product, performance, explanation, or exit ticket.",
        "Support: provide a scaffold for learners who need it and an extension challenge for fast progress.",
      ];
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;line-height:1.55;color:#17383b}h1{color:#0f766e}h2{color:#c2410c;border-bottom:1px solid #e2e8f0;padding-bottom:6px}.notice{background:#fff7ed;border-left:4px solid #f97316;padding:12px}.meta{background:#f0fdfa;padding:14px;border-radius:10px}li{margin:8px 0}</style></head><body><p><strong>BRIAN EDU RESOURCES</strong> · CBC-aligned draft</p><h1>${title}</h1><div class="notice"><strong>Editorial notice:</strong> This is an original teaching draft informed by public KICD curriculum-design and KNEC CBA references. It is not an official KICD or KNEC publication. A qualified teacher should review it before classroom use.</div><div class="meta"><strong>Grade:</strong> ${params.grade}<br><strong>Learning area:</strong> ${params.subject}<br><strong>Resource:</strong> ${params.type}<br><strong>Suggested term:</strong> Term 1<br><strong>Year:</strong> ${params.year}</div><h2>Intended learning direction</h2><p>By the end of this sequence, the learner should communicate understanding, apply the learning area in a relevant context, collaborate with peers, and reflect on feedback. Select the exact strand and sub-strand from the current school scheme before use.</p><h2>Suggested learning experiences</h2><ol>${activities.map((item) => `<li>${item}</li>`).join("")}</ol><h2>Competency and value focus</h2><ul>${CBA_COMPETENCIES.slice(0, 4).map((item) => `<li>${item}</li>`).join("")}<li>Values: respect, responsibility, integrity, and care for the community.</li></ul><h2>Assessment evidence</h2><ul><li>Observation checklist for participation and process.</li><li>Short written, oral, practical, or digital product appropriate to the learning area.</li><li>Feedback record with one strength and one next step.</li><li>Simple rubric using Beginning, Developing, Meeting, and Exceeding expectations.</li></ul><h2>Teacher review checklist</h2><ul><li>Confirm the current KICD design, strand, sub-strand, and specific learning outcomes.</li><li>Adapt language, examples, materials, and accessibility supports for the class.</li><li>Align the final task with the school’s approved assessment calendar and record-keeping process.</li></ul><p><small>Source references: KICD Junior School Designs; KNEC Competency Based Assessment page and age-based regular framework.</small></p></body></html>`;
  return { title, html };
}

export async function refreshGeneratedMaterials(prisma: PrismaClient, options?: { grades?: string[]; price?: number }) {
  await ensureResourceCatalog(prisma);
  const year = new Date().getFullYear();
  const grades = options?.grades?.length ? options.grades : [...GENERATED_GRADES];
  const price = Math.max(0, options?.price ?? Number(process.env.AUTO_RESOURCE_PRICE_KES || 50));
  let refreshed = 0;
  for (const gradeSlug of grades) {
    const grade = await prisma.grade.findUnique({ where: { slug: gradeSlug } });
    if (!grade) continue;
    for (const subjectName of JUNIOR_SCHOOL_LEARNING_AREAS) {
      const subjectSlug = slugify(subjectName);
      const subject = await prisma.subject.upsert({ where: { slug: subjectSlug }, update: { isActive: true }, create: { name: subjectName, slug: subjectSlug, isActive: true } });
      for (const resourceType of GENERATED_RESOURCE_TYPES) {
        const category = await prisma.category.findUnique({ where: { slug: resourceType.categorySlug } });
        if (!category) continue;
        const draft = buildDraft({ grade: grade.name, subject: subject.name, type: resourceType.label, year });
        const slug = slugify(`${gradeSlug}-${subjectSlug}-${resourceType.categorySlug}-cbc-${year}`);
        const description = `Original CBC-aligned draft for ${grade.name} ${subject.name}. Review the current KICD design and school assessment plan before use.`;
        await prisma.document.upsert({
          where: { slug },
          update: { title: draft.title, description, price, generatedContent: draft.html, origin: ResourceOrigin.GENERATED, curriculumVersion: "KICD Junior School Designs / KNEC CBA", sourceUrls: JSON.stringify(CBC_SOURCES), lastRefreshedAt: new Date(), isActive: true, term: Term.TERM_1, year, categoryId: category.id, gradeId: grade.id, subjectId: subject.id },
          create: { title: draft.title, slug, description, price, fileFormat: "PDF", generatedContent: draft.html, origin: ResourceOrigin.GENERATED, curriculumVersion: "KICD Junior School Designs / KNEC CBA", sourceUrls: JSON.stringify(CBC_SOURCES), lastRefreshedAt: new Date(), isActive: true, term: Term.TERM_1, year, categoryId: category.id, gradeId: grade.id, subjectId: subject.id },
        });
        refreshed += 1;
      }
    }
  }
  return { refreshed, year, price };
}
