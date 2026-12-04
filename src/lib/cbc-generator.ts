import { PrismaClient, ResourceOrigin, Term } from "@prisma/client";
import { CBC_SOURCES, GENERATED_GRADES, GENERATED_RESOURCE_TYPES, JUNIOR_SCHOOL_LEARNING_AREAS } from "@/lib/cbc-catalog";
import { ensureResourceCatalog } from "@/lib/catalog";
import { slugify } from "@/lib/utils";

const CBA_COMPETENCIES = [
  "Communication and collaboration", "Critical thinking and problem solving", "Creativity and imagination",
  "Self-efficacy", "Citizenship", "Digital literacy", "Learning to learn",
];

function buildDraft(params: { grade: string; subject: string; type: string; year: number }) {
  const isAssessment = params.type === "Topical Assessment Pack";
  const isScheme = params.type === "Scheme of Work Pack";
  const isNotes = params.type === "Teaching Notes Pack";
  const title = `${params.grade} ${params.subject} ${params.type} — CBC-aligned ${params.year}`;
  const sections = isScheme
    ? [
        ["Term planning frame", "Map the current KICD strand and sub-strand sequence across the term. Record lesson numbers, specific learning outcomes, key inquiry questions, learning experiences, resources and assessment evidence."],
        ["Weekly planning prompts", "Week 1: orientation and baseline activity. Weeks 2–7: teach and assess the selected strand sequence. Reserve the school’s confirmed half-term, examinations, games, holidays and other programmes on their actual calendar weeks."],
        ["Coverage and review", "Balance knowledge, practical performance, competencies, values and inclusion. Compare the draft with the current KICD design and the school calendar before approval."],
      ]
    : isNotes
      ? [
          ["Concept notes", "Explain the selected concept in learner-friendly language, beginning with prior knowledge and Kenyan home, school or community examples."],
          ["Teacher explanation guide", "Use a short model, demonstration or worked example, followed by guided practice and an opportunity for learners to explain their thinking."],
          ["Misconceptions and support", "Anticipate common errors, use concrete materials where appropriate, and provide scaffolds, extension and inclusive participation options."],
        ]
      : [
          ["Lesson focus", "State the strand, sub-strand, specific learning outcome and key inquiry question from the current approved curriculum design."],
          ["Learning sequence", "Starter: connect to prior experience. Explore: investigate collaboratively. Apply: complete a relevant task. Assess: collect observable evidence. Support: differentiate for learner needs."],
          ["Assessment and reflection", "Record evidence, feedback, next steps and a brief teacher reflection. Use Beginning, Developing, Meeting and Exceeding expectations only as a locally adapted guide."],
        ];
  const activityItems = isAssessment
    ? ["Diagnostic prompt using a familiar Kenyan context", "Application task with a worked or explained response", "Collaborative comparison of methods, evidence or interpretations", "Reflection and correction after feedback"]
    : ["Starter connected to learners’ prior experience", "Pair or group investigation with a recorded product", "Practical or contextual application task", "Observable formative assessment or exit ticket", "Scaffold and extension for different readiness levels"];
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>body{font-family:Arial,sans-serif;max-width:800px;margin:40px auto;line-height:1.55;color:#17383b}h1{color:#0f766e}h2{color:#c2410c;border-bottom:1px solid #e2e8f0;padding-bottom:6px}.notice{background:#fff7ed;border-left:4px solid #f97316;padding:12px}.meta{background:#f0fdfa;padding:14px;border-radius:10px}li{margin:8px 0}</style></head><body><p><strong>BRIAN EDU RESOURCES</strong> · CBC-aligned automatic draft</p><h1>${title}</h1><div class="notice"><strong>Editorial and source notice:</strong> This original draft was produced by the portal’s deterministic CBC generation engine using the governed source registry. It is not an official KICD or KNEC publication. Review the current official curriculum design, school calendar and assessment requirements before classroom use.</div><div class="meta"><strong>Grade:</strong> ${params.grade}<br><strong>Learning area:</strong> ${params.subject}<br><strong>Resource:</strong> ${params.type}<br><strong>Suggested term:</strong> Term 1<br><strong>Year:</strong> ${params.year}<br><strong>Generation status:</strong> Automatic draft with teacher-review fallback</div>${sections.map(([heading, body]) => `<h2>${heading}</h2><p>${body}</p>`).join("")}<h2>Suggested learning experiences</h2><ol>${activityItems.map((item) => `<li>${item}</li>`).join("")}</ol><h2>Competency and value focus</h2><ul>${CBA_COMPETENCIES.slice(0, 4).map((item) => `<li>${item}</li>`).join("")}<li>Values: respect, responsibility, integrity and care for the community.</li></ul><h2>Teacher quality checklist</h2><ul><li>Confirm the current KICD design, strand, sub-strand and specific learning outcomes.</li><li>Adapt examples, materials, language, accessibility supports and pacing for the class.</li><li>Align tasks with the school’s approved assessment calendar and record-keeping process.</li><li>Have a qualified teacher review and approve the final version.</li></ul><p><small>Source references: KICD curriculum materials; Kenya Education Cloud; Ministry of Education; KNEC CBA resources. Supplementary sources are governed separately and are not treated as official.</small></p></body></html>`;
  return { title, html };
}

export async function refreshGeneratedMaterials(prisma: PrismaClient, options?: { grades?: string[]; price?: number; types?: string[] }) {
  await ensureResourceCatalog(prisma);
  const year = new Date().getFullYear();
  const grades = options?.grades?.length ? options.grades : [...GENERATED_GRADES];
  const requestedTypes = options?.types?.length ? new Set(options.types) : null;
  const resourceTypes = GENERATED_RESOURCE_TYPES.filter((resourceType) => !requestedTypes || requestedTypes.has(resourceType.categorySlug));
  const price = Math.max(0, options?.price ?? Number(process.env.AUTO_RESOURCE_PRICE_KES || 50));
  let refreshed = 0;
  for (const gradeSlug of grades) {
    const grade = await prisma.grade.findUnique({ where: { slug: gradeSlug } });
    if (!grade) continue;
    for (const subjectName of JUNIOR_SCHOOL_LEARNING_AREAS) {
      const subjectSlug = slugify(subjectName);
      const subject = await prisma.subject.upsert({ where: { slug: subjectSlug }, update: { isActive: true }, create: { name: subjectName, slug: subjectSlug, isActive: true } });
      for (const resourceType of resourceTypes) {
        const category = await prisma.category.findUnique({ where: { slug: resourceType.categorySlug } });
        if (!category) continue;
        const draft = buildDraft({ grade: grade.name, subject: subject.name, type: resourceType.label, year });
        const slug = slugify(`${gradeSlug}-${subjectSlug}-${resourceType.categorySlug}-cbc-${year}`);
        const description = `Automatic ${resourceType.label.toLowerCase()} for ${grade.name} ${subject.name}. Review the current KICD design and school assessment plan before use.`;
        await prisma.document.upsert({
          where: { slug },
          update: { title: draft.title, description, price, generatedContent: draft.html, origin: ResourceOrigin.GENERATED, curriculumVersion: "KICD Junior School Designs / KNEC CBA", sourceUrls: JSON.stringify(CBC_SOURCES), lastRefreshedAt: new Date(), isActive: true, term: Term.TERM_1, year, categoryId: category.id, gradeId: grade.id, subjectId: subject.id },
          create: { title: draft.title, slug, description, price, fileFormat: "PDF", generatedContent: draft.html, origin: ResourceOrigin.GENERATED, curriculumVersion: "KICD Junior School Designs / KNEC CBA", sourceUrls: JSON.stringify(CBC_SOURCES), lastRefreshedAt: new Date(), isActive: true, term: Term.TERM_1, year, categoryId: category.id, gradeId: grade.id, subjectId: subject.id },
        });
        refreshed += 1;
      }
    }
  }
  return { refreshed, year, price, generatedTypes: resourceTypes.map((item) => item.label) };
}
