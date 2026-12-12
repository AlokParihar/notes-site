// Add a new subject here whenever you start a new course.
// slug = folder name inside /content
// address = the "memory segment" label shown in the nav (keep it short, hex-style)
// semester = groups subjects together on the homepage

// The semester the homepage opens on. Change this number when you move up a sem.
export const CURRENT_SEMESTER = 3;
// Semester buttons shown on the homepage (even if one has no subjects yet).
export const ALL_SEMESTERS = [1, 2, 3, 4, 5];

export type Subject = {
  slug: string;
  name: string;
  code?: string; // official subject code, e.g. CS303
  address: string;
  description: string;
  color: string;
  semester: number;
};

export const subjects: Subject[] = [
  {
    slug: "engineering-chemistry",
    name: "Engineering Chemistry",
    code: "BT101",
    address: "0x1100",
    description: "Water treatment, lubricants, polymers, corrosion, spectroscopy.",
    color: "#7fa08f",
    semester: 1,
  },
  {
    slug: "mathematics-i",
    name: "Mathematics I",
    code: "BT102",
    address: "0x1110",
    description: "Calculus, series, vector spaces and matrices.",
    color: "#7fa08f",
    semester: 1,
  },
  {
    slug: "english-for-communication",
    name: "English for Communication",
    code: "BT103",
    address: "0x1120",
    description: "Writing skills, vocabulary, communication, business letters.",
    color: "#7fa08f",
    semester: 1,
  },
  {
    slug: "basic-electrical-electronics",
    name: "Basic Electrical & Electronics Engineering",
    code: "BT104",
    address: "0x1130",
    description: "DC and AC circuits, magnetic circuits, machines, basic electronics.",
    color: "#7fa08f",
    semester: 1,
  },
  {
    slug: "engineering-graphics",
    name: "Engineering Graphics",
    code: "BT105",
    address: "0x1140",
    description: "Projections, sections, isometric views, CAD basics.",
    color: "#7fa08f",
    semester: 1,
  },
  {
    slug: "engineering-physics",
    name: "Engineering Physics",
    code: "BT201",
    address: "0x2100",
    description: "Quantum ideas, wave optics, solids, lasers, electrostatics.",
    color: "#7fa08f",
    semester: 2,
  },
  {
    slug: "mathematics-ii",
    name: "Mathematics II",
    code: "BT202",
    address: "0x2110",
    description: "Differential equations, complex variables, vector calculus.",
    color: "#7fa08f",
    semester: 2,
  },
  {
    slug: "basic-mechanical-engineering",
    name: "Basic Mechanical Engineering",
    code: "BT203",
    address: "0x2120",
    description: "Materials, measurement, production, fluids, thermodynamics.",
    color: "#7fa08f",
    semester: 2,
  },
  {
    slug: "basic-civil-engineering-mechanics",
    name: "Basic Civil Engineering & Mechanics",
    code: "BT204",
    address: "0x2130",
    description: "Building materials, surveying, forces, centre of gravity.",
    color: "#7fa08f",
    semester: 2,
  },
  {
    slug: "basic-computer-engineering",
    name: "Basic Computer Engineering",
    code: "BT205",
    address: "0x2140",
    description: "Computer basics, C++ and OOP, networking, DBMS, cloud.",
    color: "#7fa08f",
    semester: 2,
  },
  {
    slug: "language-lab-seminars",
    name: "Language Lab & Seminars",
    code: "BT206",
    address: "0x2150",
    description: "Speaking, reading, writing and role-play sessions.",
    color: "#7fa08f",
    semester: 2,
  },
  {
    slug: "c-programming",
    name: "C Programming",
    address: "0x1000",
    description: "Pointers, memory, syntax — from logic to code.",
    color: "#5fb3a3",
    semester: 2,
  },
  {
    slug: "energy-environmental-engineering",
    name: "Energy & Environmental Engineering",
    code: "ES301",
    address: "0x3000",
    description: "Energy systems, sustainability, environmental impact.",
    color: "#8fc79f",
    semester: 3,
  },
  {
    slug: "discrete-structure",
    name: "Discrete Structure",
    code: "CS302",
    address: "0x3010",
    description: "Sets, relations, graphs, logic — the math behind CS.",
    color: "#c9a876",
    semester: 3,
  },
  {
    slug: "data-structure",
    name: "Data Structure",
    code: "CS303",
    address: "0x3020",
    description: "Arrays, linked lists, trees, stacks, queues.",
    color: "#5fb3a3",
    semester: 3,
  },
  {
    slug: "digital-systems",
    name: "Digital Systems",
    code: "CS304",
    address: "0x3030",
    description: "Logic gates, boolean algebra, circuit design.",
    color: "#8fc7e0",
    semester: 3,
  },
  {
    slug: "oop-methodology",
    name: "Object Oriented Programming & Methodology",
    code: "CS305",
    address: "0x3040",
    description: "Classes, objects, inheritance, polymorphism.",
    color: "#c99b5f",
    semester: 3,
  },
  {
    slug: "mathematics-iii",
    name: "Mathematics-III",
    code: "BT401",
    address: "0x4000",
    description: "Numerical methods, transforms and probability.",
    color: "#7fa08f",
    semester: 4,
  },
  {
    slug: "analysis-design-of-algorithm",
    name: "Analysis & Design of Algorithm",
    code: "CS402",
    address: "0x4010",
    description: "Sorting, greedy, dynamic programming, backtracking, NP-completeness.",
    color: "#7fa08f",
    semester: 4,
  },
  {
    slug: "software-engineering",
    name: "Software Engineering",
    code: "CS403",
    address: "0x4020",
    description: "Process models, requirements, design, testing, maintenance.",
    color: "#7fa08f",
    semester: 4,
  },
  {
    slug: "computer-organization-architecture",
    name: "Computer Organization & Architecture",
    code: "CS404",
    address: "0x4030",
    description: "CPU, control unit, arithmetic, I/O, memory, multiprocessors.",
    color: "#7fa08f",
    semester: 4,
  },
  {
    slug: "operating-systems",
    name: "Operating Systems",
    code: "CS405",
    address: "0x4040",
    description: "Processes, scheduling, memory, file systems, deadlocks.",
    color: "#7fa08f",
    semester: 4,
  },
  {
    slug: "programming-practices",
    name: "Programming Practices",
    code: "CS406",
    address: "0x4050",
    description: "Java, collections, web technologies, .NET, Python, MATLAB.",
    color: "#7fa08f",
    semester: 4,
  },
  {
    slug: "theory-of-computation",
    name: "Theory of Computation",
    code: "CS501",
    address: "0x5000",
    description: "Automata, grammars, push-down automata, Turing machines.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "database-management-systems",
    name: "Database Management Systems",
    code: "CS502",
    address: "0x5010",
    description: "ER model, SQL, normalization, transactions, PL/SQL.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "data-analytics",
    name: "Data Analytics",
    code: "CS503A",
    address: "0x5020",
    description: "Statistics, big data, Hadoop MapReduce, Pig and Hive.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "pattern-recognition",
    name: "Pattern Recognition",
    code: "CS503B",
    address: "0x5021",
    description: "Classification, clustering, feature selection.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "cyber-security",
    name: "Cyber Security",
    code: "CS503C",
    address: "0x5022",
    description: "Cyber crime, IT Act, attack tools and methods.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "internet-web-technology",
    name: "Internet and Web Technology",
    code: "CS504A",
    address: "0x5030",
    description: "HTML, CSS, JavaScript, XML, PHP and MySQL.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "object-oriented-programming",
    name: "Object Oriented Programming",
    code: "CS504B",
    address: "0x5031",
    description: "C basics to OOP concepts.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "introduction-to-dbms",
    name: "Introduction to Database Management Systems",
    code: "CS504C",
    address: "0x5032",
    description: "DBMS concepts, data models, SQL basics.",
    color: "#7fa08f",
    semester: 5,
  },
  {
    slug: "linux-lab",
    name: "Linux Lab",
    code: "CS505",
    address: "0x5040",
    description: "Linux shell, file system, processes, security, DHCP.",
    color: "#7fa08f",
    semester: 5,
  },
];

export function getSubject(slug: string) {
  return subjects.find((s) => s.slug === slug);
}

export function getSemesters() {
  const sems = Array.from(new Set(subjects.map((s) => s.semester))).sort(
    (a, b) => a - b
  );
  return sems.map((sem) => ({
    semester: sem,
    subjects: subjects.filter((s) => s.semester === sem),
  }));
}

// Tile / header colours (CSS variables from globals.css). A subject gets the
// colour matching its position inside its semester, so the homepage tile and the
// subject page header always agree.
export const TILE_COLOURS = [
  "var(--blue)",
  "var(--ochre)",
  "var(--sage)",
  "var(--mauve)",
  "var(--terra)",
];

export function getTileColour(slug: string) {
  const subject = getSubject(slug);
  if (!subject) return TILE_COLOURS[0];
  const sameSem = subjects.filter((x) => x.semester === subject.semester);
  const index = sameSem.findIndex((x) => x.slug === slug);
  return TILE_COLOURS[index % TILE_COLOURS.length];
}
