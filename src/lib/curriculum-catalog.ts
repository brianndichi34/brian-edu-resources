export type CurriculumSubStrand = {
  name: string;
  topic?: string;
};

export type CurriculumStrand = {
  name: string;
  subStrands: CurriculumSubStrand[];
};

export type CurriculumOutline = {
  grade: string;
  subject: string;
  sourceUrl: string;
  sourceLabel: string;
  strands: CurriculumStrand[];
};

const KICD = "https://kicd.ac.ke/cbc-materials/";

/**
 * Small, source-linked outline anchors used to make selection safer than free
 * typing. This catalogue is intentionally expandable; teachers can still use
 * the manual entry box where a current design is not yet indexed here.
 */
export const CURRICULUM_OUTLINES: CurriculumOutline[] = [
  {
    grade: "Grade 9",
    subject: "Integrated Science",
    sourceUrl: "https://kicd.ac.ke/wp-content/uploads/2024/06/Integrated-Science-Grade-9-Design-Formatted-April-2024.pdf",
    sourceLabel: "KICD Grade 9 Integrated Science design",
    strands: [
      { name: "1.0 Mixtures, Elements and Compounds", subStrands: [{ name: "Mixtures", topic: "Separation of mixtures" }, { name: "Elements", topic: "Properties of elements" }, { name: "Compounds", topic: "Formation and uses of compounds" }] },
      { name: "2.0 Living Things and their Environment", subStrands: [{ name: "The Cell", topic: "Cell structure and functions" }, { name: "Reproduction", topic: "Reproduction in plants and animals" }] },
      { name: "3.0 Force and Energy", subStrands: [{ name: "Pressure", topic: "Pressure in fluids" }, { name: "Transformation of Energy", topic: "Energy transformations" }] },
    ],
  },
  {
    grade: "Grade 9",
    subject: "Agriculture",
    sourceUrl: "https://kicd.ac.ke/wp-content/uploads/2024/06/Agriculture-Grade-9-Formatted-April-2024.pdf",
    sourceLabel: "KICD Grade 9 Agriculture design",
    strands: [
      { name: "1.0 Conservation of Resources", subStrands: [{ name: "Soil and Water Conservation", topic: "Soil and water conservation practices" }, { name: "Agro-biodiversity", topic: "Conserving agricultural biodiversity" }] },
      { name: "2.0 Food Production", subStrands: [{ name: "Crop Production", topic: "Sustainable crop production" }, { name: "Livestock Production", topic: "Improved livestock management" }] },
    ],
  },
  {
    grade: "Grade 9",
    subject: "Social Studies",
    sourceUrl: "https://kicd.ac.ke/wp-content/uploads/2024/06/Social-Studies-Grade-9-Design-Formatted-April-2024.pdf",
    sourceLabel: "KICD Grade 9 Social Studies design",
    strands: [
      { name: "1.0 Citizenship", subStrands: [{ name: "Rights and Responsibilities", topic: "Responsible citizenship" }, { name: "National Values", topic: "Values in community life" }] },
      { name: "2.0 People and Relationships", subStrands: [{ name: "Family and Community", topic: "Changing family and community relationships" }, { name: "Culture", topic: "Cultural diversity" }] },
    ],
  },
  {
    grade: "Grade 9",
    subject: "Pre-Technical Studies",
    sourceUrl: "https://kicd.ac.ke/wp-content/uploads/2024/06/Pre-Technical-Studies-Grade-9.pdf",
    sourceLabel: "KICD Grade 9 Pre-Technical Studies design",
    strands: [
      { name: "1.0 Foundations of Pre-Technical Studies", subStrands: [{ name: "Safety in the Workshop", topic: "Workshop safety practices" }, { name: "Materials and Tools", topic: "Selecting and caring for tools" }] },
      { name: "2.0 Communication and Production", subStrands: [{ name: "Technical Drawing", topic: "Basic technical drawing" }, { name: "Entrepreneurship", topic: "Identifying production opportunities" }] },
    ],
  },
  {
    grade: "Grade 1",
    subject: "Indigenous Language",
    sourceUrl: "https://kicd.ac.ke/cbc-materials/curriculum-designs/",
    sourceLabel: "KICD Grade 1 curriculum designs",
    strands: [
      { name: "1.0 The Home", subStrands: [{ name: "Naming people and objects at home", topic: "Oral language at home" }, { name: "Activities at home", topic: "Describing home activities" }] },
      { name: "2.0 The School", subStrands: [{ name: "People at school", topic: "Naming people at school" }, { name: "School activities", topic: "Talking about school activities" }] },
    ],
  },
];

export const CURRICULUM_DESIGN_INDEX_URL = KICD;

export function getCurriculumOutline(grade: string, subject: string) {
  return CURRICULUM_OUTLINES.find((outline) => outline.grade === grade && outline.subject === subject);
}
