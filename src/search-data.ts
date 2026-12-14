export const categories = [
  "Research",
  "Courses",
  "Admissions",
  "Faculty",
  "Scholarships",
  "News",
] as const;
export type Category = (typeof categories)[number];

export type UniversityDocument = {
  id: string;
  title: string;
  content: string;
  category: Category;
  date: string;
  department: string;
  source: string;
  path: string;
};

export const suggestions = [
  "machine learning",
  "machine learning courses",
  "machine learning research",
  "machine learning seminar",
  "graduate admissions",
  "graduate admissions requirements",
  "graduate admissions deadlines",
  "scholarship deadlines",
  "scholarship eligibility",
  "scholarship application requirements",
  "scholarships and financial aid",
  "computer science courses",
  "faculty directory",
  "research opportunities",
  "public health",
  "student financial aid",
  "data science",
  "campus news",
  "university programs",
];

export const starterHistory = ["machine learning", "graduate admissions", "scholarship deadlines"];
export const datasetName = "University Open Index";

const subjects = [
  [
    "Computer Science",
    "Machine Learning",
    "model evaluation, neural networks, and the practical challenges of deploying responsible AI",
    "cs",
  ],
  [
    "Data Science",
    "Applied Data Science",
    "statistical methods, reproducible data analysis, and visualization",
    "data",
  ],
  [
    "Environmental Studies",
    "Climate and Sustainability",
    "climate adaptation, carbon accounting, and the role of local communities in conservation",
    "environment",
  ],
  [
    "Public Health",
    "Population Health",
    "health equity, epidemiology, and the evaluation of public health interventions",
    "health",
  ],
  [
    "Economics",
    "Behavioral Economics",
    "decision-making, market incentives, and experiments in public policy",
    "economics",
  ],
  [
    "Education",
    "Learning Sciences",
    "student engagement, inclusive teaching, and the design of learning environments",
    "education",
  ],
  [
    "Engineering",
    "Sustainable Engineering",
    "energy systems, sustainable materials, and human-centered design",
    "engineering",
  ],
  [
    "Humanities",
    "Digital Humanities",
    "digital archives, cultural analysis, and new methods for studying historical sources",
    "humanities",
  ],
] as const;

const templates: { title: string; category: Category; text: string; path: string }[] = [
  {
    title: "Introduction to $topic",
    category: "Courses",
    text: "This introductory course covers $focus. The syllabus includes learning outcomes, weekly assignments, and prerequisite guidance for undergraduate students.",
    path: "catalog/introduction",
  },
  {
    title: "$topic: Current Directions and Open Questions",
    category: "Research",
    text: "This research paper surveys recent work on $focus. The authors identify gaps in the literature and offer a set of testable questions for future study.",
    path: "repository/current-directions",
  },
  {
    title: "Graduate Admissions in $department",
    category: "Admissions",
    text: "Explore university graduate programs, application deadlines, entry requirements, and supporting materials. Applicants can review program options and find contact information for admissions advising.",
    path: "admissions/graduate",
  },
  {
    title: "$department Faculty Directory",
    category: "Faculty",
    text: "Find faculty profiles, office hours, and research groups in $department. The directory describes expertise in $focus and lists advisers who are accepting students.",
    path: "people/faculty-directory",
  },
  {
    title: "$department Scholarships and Financial Aid",
    category: "Scholarships",
    text: "Review scholarship deadlines, application requirements, and eligibility for awards in $department. The guide also covers student financial aid, travel grants, and funding for independent research.",
    path: "funding/scholarships",
  },
  {
    title: "New $topic Initiative Opens to Students",
    category: "News",
    text: "The university announced a new cross-department initiative focused on $focus. Students will be invited to attend workshops and join pilot research projects.",
    path: "news/student-initiative",
  },
  {
    title: "Advanced Seminar in $topic",
    category: "Courses",
    text: "This seminar invites students to examine current debates around $focus. Participants will lead a reading discussion and present a final independent project.",
    path: "catalog/advanced-seminar",
  },
  {
    title: "Research Opportunities in $department",
    category: "Research",
    text: "Browse open research opportunities for undergraduate and graduate students interested in $focus. Each listing includes an expected time commitment and a faculty contact.",
    path: "repository/research-opportunities",
  },
  {
    title: "$department Undergraduate Application Guide",
    category: "Admissions",
    text: "This admissions guide explains how to apply to the university, plan prerequisite coursework, and submit a portfolio when required. It includes a checklist for first-year and transfer applicants.",
    path: "admissions/undergraduate",
  },
  {
    title: "Meet the $topic Research Group",
    category: "Faculty",
    text: "The research group brings together faculty, graduate students, and visiting scholars working on $focus. See member profiles and the schedule for open lab meetings.",
    path: "people/research-group",
  },
  {
    title: "$department Graduate Research Fellowship",
    category: "Scholarships",
    text: "The fellowship funds graduate projects that advance scholarship in $department. Review the application timeline, selection criteria, award terms, and nomination process.",
    path: "funding/research-fellowship",
  },
  {
    title: "$topic Research Symposium: Program and Highlights",
    category: "News",
    text: "The annual campus symposium features lectures and poster sessions on $focus. The program includes student presentations, a faculty roundtable, and a community panel.",
    path: "news/research-symposium",
  },
  {
    title: "$department Course Catalog and Degree Requirements",
    category: "Courses",
    text: "Compare credit requirements, elective courses, and degree pathways for $department. Sample schedules show how students can plan a balanced semester and prepare for a capstone.",
    path: "catalog/degree-requirements",
  },
  {
    title: "A Reproducible Framework for $topic",
    category: "Research",
    text: "This paper presents an open framework for evaluating work on $focus. It documents the study design, explains limitations, and links the findings to broader research priorities.",
    path: "repository/reproducible-framework",
  },
  {
    title: "International Student Admissions for $department",
    category: "Admissions",
    text: "Learn about academic records, English-language requirements, and application timelines. The university provides advising for prospective international students and transfer applicants.",
    path: "admissions/international",
  },
  {
    title: "$department Student Project Showcase",
    category: "News",
    text: "Explore selected student projects investigating $focus. The showcase includes project summaries and notes from faculty mentors about the work behind each contribution.",
    path: "news/project-showcase",
  },
];

export const sampleDocuments: UniversityDocument[] = templates.flatMap((template, row) =>
  subjects.map(([department, topic, focus, slug], col) => {
    const substitute = (value: string) =>
      value
        .replaceAll("$topic", topic)
        .replaceAll("$department", department)
        .replaceAll("$focus", focus);
    return {
      id: `${slug}-${row + 1}`,
      title: substitute(template.title),
      content: substitute(template.text),
      category: template.category,
      date: `202${6 - ((row + col) % 3)}-${String(((row * 3 + col) % 12) + 1).padStart(2, "0")}-${String(((row * 7 + col) % 26) + 1).padStart(2, "0")}`,
      department,
      source: "University Open Index",
      path: `${slug}/${template.path}`,
    };
  }),
);

const termGroups = [
  ["university", "college", "institute"],
  ["admission", "application", "enrollment", "entry requirements"],
  ["scholarship", "fellowship", "financial aid", "funding", "grant"],
  ["course", "class", "syllabus", "seminar", "catalog"],
  ["faculty", "adviser", "professor", "mentor"],
  ["research", "study", "paper", "literature"],
  ["machine learning", "neural network", "responsible AI", "model evaluation"],
  ["climate", "sustainability", "conservation"],
  ["degree", "program", "graduate", "undergraduate"],
];

const stopWords = new Set(["a", "an", "and", "for", "in", "of", "the", "to", "with"]);

export const tokenize = (value: string) => value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const stem = (token: string) => (token.length > 4 ? token.replace(/s$/, "") : token);
const searchWords = (query: string) =>
  tokenize(query)
    .filter((word) => !stopWords.has(word))
    .map(stem);

export function relatedTerms(query: string) {
  const words = new Set(searchWords(query));
  const normalized = query.toLowerCase();
  return [
    ...new Set(
      termGroups.flatMap((group) =>
        group.some((term) =>
          term.includes(" ") ? normalized.includes(term) : words.has(stem(term)),
        )
          ? group.filter((term) => !normalized.includes(term))
          : [],
      ),
    ),
  ].slice(0, 6);
}

export function rankDocuments(documents: UniversityDocument[], query: string, semantic: boolean) {
  const start = performance.now();
  const words = [...new Set(searchWords(query))];
  const terms = semantic ? relatedTerms(query) : [];
  const ranked = documents
    .flatMap((doc) => {
      if (!query) return [{ doc, score: 0 }];
      const title = doc.title.toLowerCase();
      const text = `${doc.content} ${doc.category} ${doc.department}`.toLowerCase();
      const titleWords = new Set(tokenize(title).map(stem));
      const bodyWords = new Set(tokenize(text).map(stem));
      const exact = words.map((word) => (titleWords.has(word) ? 8 : bodyWords.has(word) ? 3 : 0));
      const related = terms.filter((term) => {
        const tokens = searchWords(term);
        return tokens.length === 1
          ? titleWords.has(tokens[0]) || bodyWords.has(tokens[0])
          : `${title} ${text}`.includes(term);
      }).length;
      if (
        title !== query.toLowerCase() &&
        !(words.length && exact.every(Boolean)) &&
        !(semantic && related)
      )
        return [];
      const score = Math.min(
        100,
        Math.round(
          38 +
            exact.reduce<number>((sum, n) => sum + n, 0) * 3 +
            related * 3 +
            (title.includes(query.toLowerCase()) ? 18 : 0),
        ),
      );
      return [{ doc, score }];
    })
    .sort((a, b) => b.score - a.score || b.doc.date.localeCompare(a.doc.date));
  return { ranked, terms, elapsed: (performance.now() - start) / 1000 };
}

export function searchLink(query: string, category = "", semantic = false) {
  const params = new URLSearchParams();
  if (query.trim()) params.set("q", query.trim());
  if (category) params.set("category", category);
  if (semantic) params.set("semantic", "1");
  return `/search${params.size ? `?${params}` : ""}`;
}

export function formatDate(value: string) {
  if (!value) return "Undated";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
}

export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
