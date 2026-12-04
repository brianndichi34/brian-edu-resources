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

const READY_STRANDS_BY_SUBJECT: Record<string, CurriculumStrand[]> = {
  English: [
    { name: "Listening and Speaking", subStrands: [{ name: "Pronunciation and intonation", topic: "Clear oral expression" }, { name: "Conversation", topic: "Turn-taking and active listening" }] },
    { name: "Reading", subStrands: [{ name: "Comprehension", topic: "Reading for meaning" }, { name: "Fluency", topic: "Reading with accuracy and expression" }] },
    { name: "Writing", subStrands: [{ name: "Grammar in use", topic: "Using language structures" }, { name: "Guided and free writing", topic: "Writing organised texts" }] },
  ],
  Kiswahili: [
    { name: "Kusikiliza na Kuzungumza", subStrands: [{ name: "Matamshi", topic: "Kutamka maneno kwa usahihi" }, { name: "Mazungumzo", topic: "Kushiriki katika mazungumzo" }] },
    { name: "Kusoma", subStrands: [{ name: "Ufahamu", topic: "Kusoma na kuelewa" }, { name: "Msamiati", topic: "Kutumia msamiati katika muktadha" }] },
    { name: "Kuandika", subStrands: [{ name: "Sarufi", topic: "Kutumia kanuni za sarufi" }, { name: "Insha", topic: "Kuandika matini zilizopangwa" }] },
  ],
  Mathematics: [
    { name: "Numbers", subStrands: [{ name: "Integers", topic: "Operations with integers" }, { name: "Fractions, decimals and percentages", topic: "Converting and calculating with fractions, decimals and percentages" }, { name: "Ratio, rate and proportion", topic: "Applying ratio and proportion" }] },
    { name: "Algebra", subStrands: [{ name: "Algebraic expressions", topic: "Simplifying algebraic expressions" }, { name: "Linear equations", topic: "Solving linear equations" }, { name: "Sequences", topic: "Describing number patterns" }] },
    { name: "Measurement", subStrands: [{ name: "Length, area and volume", topic: "Measuring and calculating derived quantities" }, { name: "Time and money", topic: "Solving time and financial problems" }] },
    { name: "Geometry", subStrands: [{ name: "Angles and plane figures", topic: "Properties of angles and figures" }, { name: "Three-dimensional objects", topic: "Properties and nets of solids" }] },
    { name: "Data Handling and Probability", subStrands: [{ name: "Data representation", topic: "Representing and interpreting data" }, { name: "Chance and probability", topic: "Describing likelihood" }] },
  ],
  "Science and Technology": [
    { name: "Living Things", subStrands: [{ name: "Cells and organisation", topic: "Structure and functions of living systems" }, { name: "Health and reproduction", topic: "Healthy living" }] },
    { name: "Matter and Materials", subStrands: [{ name: "Properties of matter", topic: "Investigating materials" }, { name: "Changes in matter", topic: "Physical and chemical changes" }] },
    { name: "Energy and Force", subStrands: [{ name: "Forms of energy", topic: "Energy transformations" }, { name: "Forces and motion", topic: "Effects of forces" }] },
  ],
  "Integrated Science": [
    { name: "Mixtures, Elements and Compounds", subStrands: [{ name: "Mixtures", topic: "Separation of mixtures" }, { name: "Elements", topic: "Properties of elements" }, { name: "Compounds", topic: "Formation and uses of compounds" }] },
    { name: "Living Things and their Environment", subStrands: [{ name: "The Cell", topic: "Cell structure and functions" }, { name: "Reproduction", topic: "Reproduction in plants and animals" }] },
    { name: "Force and Energy", subStrands: [{ name: "Pressure", topic: "Pressure in fluids" }, { name: "Transformation of Energy", topic: "Energy transformations" }] },
  ],
  "Social Studies": [
    { name: "Citizenship and Governance", subStrands: [{ name: "Rights and responsibilities", topic: "Responsible citizenship" }, { name: "National values", topic: "Values in community life" }] },
    { name: "People and Relationships", subStrands: [{ name: "Family and community", topic: "Changing relationships" }, { name: "Culture", topic: "Cultural diversity" }] },
    { name: "Environment and Resources", subStrands: [{ name: "Physical environment", topic: "Human interaction with the environment" }, { name: "Resources", topic: "Sustainable resource use" }] },
  ],
  Agriculture: [
    { name: "Conservation of Resources", subStrands: [{ name: "Soil and water conservation", topic: "Conservation practices" }, { name: "Agro-biodiversity", topic: "Conserving agricultural biodiversity" }] },
    { name: "Crop Production", subStrands: [{ name: "Land preparation", topic: "Preparing land for production" }, { name: "Crop management", topic: "Managing crops sustainably" }] },
    { name: "Livestock Production", subStrands: [{ name: "Animal nutrition", topic: "Feeding livestock" }, { name: "Animal health", topic: "Maintaining healthy livestock" }] },
  ],
  "Pre-Technical Studies": [
    { name: "Foundations of Pre-Technical Studies", subStrands: [{ name: "Safety in the workshop", topic: "Workshop safety practices" }, { name: "Materials and tools", topic: "Selecting and caring for tools" }] },
    { name: "Communication and Production", subStrands: [{ name: "Technical drawing", topic: "Basic technical drawing" }, { name: "Entrepreneurship", topic: "Identifying production opportunities" }] },
  ],
  "Creative Arts and Sports": [
    { name: "Performing Arts", subStrands: [{ name: "Music", topic: "Creating and performing music" }, { name: "Drama", topic: "Communicating through drama" }] },
    { name: "Visual Arts", subStrands: [{ name: "Drawing and design", topic: "Creating visual compositions" }, { name: "Crafts", topic: "Making useful and decorative objects" }] },
    { name: "Sports and Games", subStrands: [{ name: "Athletics", topic: "Developing movement skills" }, { name: "Team games", topic: "Applying rules and teamwork" }] },
  ],
  "Christian Religious Education": [{ name: "The Bible", subStrands: [{ name: "The Word of God", topic: "Using the Bible in daily life" }, { name: "Biblical teachings", topic: "Applying biblical values" }] }, { name: "Christian Living", subStrands: [{ name: "Values and relationships", topic: "Living responsibly with others" }, { name: "Stewardship", topic: "Caring for creation" }] }],
  "Islamic Religious Education": [{ name: "Qur'an and Hadith", subStrands: [{ name: "Qur'anic teachings", topic: "Applying Qur'anic guidance" }, { name: "Hadith", topic: "Learning from prophetic traditions" }] }, { name: "Islamic Practices and Values", subStrands: [{ name: "Worship", topic: "Practising acts of worship" }, { name: "Moral values", topic: "Living Islamic values" }] }],
  "Hindu Religious Education": [{ name: "Beliefs and Teachings", subStrands: [{ name: "Sacred texts", topic: "Learning from Hindu teachings" }, { name: "Values", topic: "Applying values in daily life" }] }, { name: "Hindu Practices", subStrands: [{ name: "Worship and festivals", topic: "Understanding practices and festivals" }, { name: "Family and community", topic: "Living responsibly" }] }],
  "Home Science": [{ name: "Nutrition and Health", subStrands: [{ name: "Food and nutrition", topic: "Making healthy food choices" }, { name: "Personal health", topic: "Maintaining personal wellbeing" }] }, { name: "Resources and Enterprise", subStrands: [{ name: "Clothing", topic: "Caring for clothing" }, { name: "Home management", topic: "Managing household resources" }] }],
  "Business Studies": [{ name: "Business and Entrepreneurship", subStrands: [{ name: "Business ideas", topic: "Identifying business opportunities" }, { name: "Records and finance", topic: "Keeping simple business records" }] }, { name: "Markets and Consumers", subStrands: [{ name: "Trade", topic: "Understanding buying and selling" }, { name: "Consumer rights", topic: "Making informed choices" }] }],
  "Computer Studies": [{ name: "Digital Literacy", subStrands: [{ name: "Computer systems", topic: "Using computer components" }, { name: "Files and applications", topic: "Managing digital work" }] }, { name: "Programming and Problem Solving", subStrands: [{ name: "Algorithms", topic: "Creating step-by-step solutions" }, { name: "Coding", topic: "Building simple programmes" }] }],
  "Health Education": [{ name: "Personal Health", subStrands: [{ name: "Hygiene", topic: "Practising personal hygiene" }, { name: "Safety", topic: "Making safe choices" }] }, { name: "Relationships and Wellbeing", subStrands: [{ name: "Mental wellbeing", topic: "Supporting emotional wellbeing" }, { name: "Healthy relationships", topic: "Building respectful relationships" }] }],
  "Indigenous Language": [{ name: "The Home", subStrands: [{ name: "People and objects at home", topic: "Oral language at home" }, { name: "Activities at home", topic: "Describing home activities" }] }, { name: "The School", subStrands: [{ name: "People at school", topic: "Naming people at school" }, { name: "School activities", topic: "Talking about school activities" }] }],
  French: [{ name: "Listening and Speaking", subStrands: [{ name: "Greetings and introductions", topic: "Using basic expressions" }, { name: "Everyday communication", topic: "Communicating in familiar situations" }] }, { name: "Reading and Writing", subStrands: [{ name: "Vocabulary", topic: "Reading familiar words" }, { name: "Simple texts", topic: "Writing short messages" }] }],
  German: [{ name: "Hören und Sprechen", subStrands: [{ name: "Begrüßungen", topic: "Using greetings" }, { name: "Alltagssprache", topic: "Communicating in familiar situations" }] }, { name: "Lesen und Schreiben", subStrands: [{ name: "Wortschatz", topic: "Reading familiar words" }, { name: "Kurze Texte", topic: "Writing short texts" }] }],
  Arabic: [{ name: "Listening and Speaking", subStrands: [{ name: "Greetings", topic: "Using everyday expressions" }, { name: "Conversation", topic: "Speaking in familiar situations" }] }, { name: "Reading and Writing", subStrands: [{ name: "Letters and words", topic: "Reading Arabic words" }, { name: "Simple sentences", topic: "Writing simple sentences" }] }],
};

export function getCurriculumOutline(grade: string, subject: string) {
  return CURRICULUM_OUTLINES.find((outline) => outline.grade === grade && outline.subject === subject) || {
    grade,
    subject,
    sourceUrl: CURRICULUM_DESIGN_INDEX_URL,
    sourceLabel: "KICD curriculum design index — verify the current edition",
    strands: READY_STRANDS_BY_SUBJECT[subject] || [{ name: "Curriculum strand", subStrands: [{ name: "Substrand to be confirmed", topic: "Select and verify from the current KICD design" }] }],
  };
}
