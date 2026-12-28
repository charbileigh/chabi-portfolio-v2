import { guideTopics } from "./guide-topics";

export const profile = {
  fullName: "Mmasechaba Justicia Francesca Seopa",
  firstName: "Mmasechaba",
  rest: "Justicia Francesca Seopa",
  nickname: "Chabi",
  role: "Technical Systems Analyst",
  summary: "Technical Systems Analyst with over four years of experience across software development, systems analysis, quality assurance and enterprise platform support within telecommunications and IoT. I translate client requirements into technical solutions, design workflows, validate integrations and contribute to the configuration, implementation and evaluation of AI-enabled solutions.",
  careerGoal: "Forward Deployed AI Engineer",
  location: "Johannesburg, South Africa",
  email: "chabi.seopa@gmail.com",
  linkedin: "https://linkedin.com/in/chabi-seopa",
  github: "https://github.com/charbileigh",
};

export const portfolioNarrative = {
  introduction: [
    "I’m a Technical Systems Analyst with over four years of experience working across software development, quality assurance and enterprise telecommunications and IoT platforms.",
    "I work with clients and engineering teams to understand business problems, design workflows, investigate data and validate integrations. I’m also expanding my work into AI agent configuration, integration and evaluation.",
  ],
  supporting: "Practical testing and product-development projects, with source code and live demos where available.",
  background: "My long-term goal is to become a Forward Deployed AI Engineer, combining my experience in systems analysis, software engineering and data with applied AI to solve real-world business problems.",
};

export type CaseStudyPath = "/projects/petal-trace" | "/projects/rose-query" | "/projects/pink-loop" | "/projects/bunny-burrow";

export const professionalAiCaseStudy = {
  title: "AI-assisted information retrieval on a telecommunications platform",
  problem: "Users experienced difficulty navigating a complex telecommunications platform and locating information across large datasets.",
  contributions: [
    "Worked with developers to translate the business problem into an AI proof of concept.",
    "Configured AI agents, reusable skills and access restrictions.",
    "Tested responses for accuracy and appropriate access.",
    "Demonstrated the prototype and its capabilities.",
  ],
  outcome: "Contributed to the development of a working prototype that demonstrated how AI could assist users with platform navigation and information retrieval.",
  boundary: "An anonymised professional example, separate from Enterprise AI Navigator, my independent engineering project.",
};

export const currentLearning = [
  "Forward Deployed AI Engineering — Krish Naik Academy",
  "Applied AI Engineering — DataCamp",
  "Enterprise AI integration and evaluation",
];

export type CaseStudyProject = {
  name: string;
  category: string;
  demo?: string;
  code: string;
  caseStudyPath: CaseStudyPath;
};

export type FeaturedProject = {
  name: string;
  category: string;
  blurb: string;
  cvSummary: string;
  demo: string;
  code: string;
  cover: "trace" | "query";
  caseStudyPath: CaseStudyPath;
  tags: string[];
};

export const petalTraceProject: FeaturedProject = {
  name: "Petal Trace",
  category: "Requirements & testing",
  blurb: "A traceability board linking requirements, test cases and defects, with a release readiness view that turns test evidence into risks and next actions.",
  cvSummary: "Requirements & test traceability",
  demo: "https://charbileigh.github.io/Petal-trace-traceability-board/",
  code: "https://github.com/charbileigh/Petal-trace-traceability-board",
  cover: "trace",
  caseStudyPath: "/projects/petal-trace",
  tags: ["Traceability", "Release readiness", "JavaScript"],
};

export const roseQueryProject: FeaturedProject = {
  name: "Rose Query",
  category: "SQL & data",
  blurb: "A SQL practice playground with sample-data answer checking, written clues and an optional AI tutor service.",
  cvSummary: "SQL & answer checking",
  demo: "https://charbileigh.github.io/Rose-query-sql-playground/",
  code: "https://github.com/charbileigh/Rose-query-sql-playground",
  cover: "query",
  caseStudyPath: "/projects/rose-query",
  tags: ["SQLite", "Joins", "In-browser"],
};

export const featuredProjects: FeaturedProject[] = [petalTraceProject, roseQueryProject];

export type ProjectCaseStudy = {
  projectName: string;
  headline: string;
  problem: string;
  contribution: string;
  tools: string[];
  evidence: string[];
  outcome: string;
};

export const projectCaseStudies = {
  petalTrace: {
    projectName: "Petal Trace",
    headline: "From requirement coverage to a release decision a person can defend.",
    problem: "Requirements, test cases and defects can become disconnected, making it difficult to see what still needs testing or which defects affect a requirement. A coverage figure can also look reassuring while a covered requirement has a failed test and an open defect.",
    contribution: "I built a browser-based board where requirements include acceptance criteria and priority, link to many test cases and surface defects through those tests. I also added search, coverage filters, browser persistence and JSON export. A release readiness dashboard then classifies each requirement’s risk from its priority, test results and unresolved defects, shows which requirements a defective test affects and lists recommended actions. The rules are fixed, and approval stays a recorded human decision.",
    tools: ["HTML", "CSS", "JavaScript", "Browser localStorage", "JSON"],
    evidence: [
      "Many-to-many links between requirements and test cases",
      "Coverage and open-defect summaries with explicit definitions",
      "Fixed release-risk rules with impact analysis and recommended actions, recalculated on every change",
      "Twelve automated rule tests run on GitHub, plus a scripted browser check of the dashboard",
      "A recorded approve-or-hold decision that needs a written reason to accept open risks and is flagged when evidence changes",
    ],
    outcome: "The working demo gives a reviewer one place to find requirements without tests, inspect linked evidence and export a portable board snapshot. Its fictional portal shows 75% coverage, yet only 3 of 8 requirements are verified and the release reads “Not ready” with two critical risks. Coverage still means having a linked test—not proof that the test passed—and the dashboard advises; it never approves a release. The older editing features have no automated tests, and the data is demo data.",
  },
  roseQuery: {
    projectName: "Rose Query",
    headline: "Helping learners understand SQL mistakes—with local checks and optional AI clues.",
    problem: "A query can run without being correct: joining two primary keys, for example, may return plausible rows for the wrong customers. Learners need a low-setup way to inspect relationships, compare results and get a useful clue without being handed the solution.",
    contribution: "I built a SQLite playground around a fictional shop database, with schema exploration, editable data and four guided challenges. A separate read-only worker checks answers against a fresh sample database, while Rose Tutor offers written feedback. An optional Python/FastAPI service can generate an extra OpenAI clue on request; SQL execution and grading stay in the browser.",
    tools: ["HTML", "CSS", "JavaScript", "SQLite", "sql.js / WebAssembly", "Web Workers", "Python / FastAPI", "OpenAI (optional)"],
    evidence: [
      "Separate workers for editable SQL exploration and read-only answer checking",
      "Result-based checking of columns, cell values, duplicate rows and required ordering—not SQL text matching",
      "Twelve documented answer attempts, including alternative correct queries and common mistakes",
      "Optional clue generation with structured output checks, explicit source labels and written fallback hints",
    ],
    outcome: "On GitHub Pages, learners can run SQL, check challenge answers and use written clues without an account or AI key. The optional local server adds generated follow-up clues when configured. A matching answer means equivalence on this fictional sample, not correctness on every dataset. Repository tests include simulated provider responses; no measured learning gains or live AI-quality results are claimed.",
  },
  pinkLoop: {
    projectName: "Pink Loop e2e",
    headline: "Validating a complete shopping journey with an independent test system.",
    problem: "A storefront can have individually working controls while the full catalogue-to-checkout journey still breaks. Browser presentation, inventory responses and environment-dependent authentication need different kinds of evidence.",
    contribution: "I built a standalone Playwright test repository with configurable target URLs, three viewport profiles, browser journey checks and direct inventory-chat API assertions. An opt-in scenario covers registration, fictional checkout and logout in PostgreSQL mode.",
    tools: ["TypeScript", "Playwright", "Chromium", "HTML reports", "Browser traces"],
    evidence: ["Catalogue, search, category, cart and fictional-payment assertions", "Theme persistence, inventory-chat UI and API checks", "Desktop, iPhone and iPad profiles with failure diagnostics"],
    outcome: "The repository provides repeatable checks and diagnostic artifacts for a separately running shop. It demonstrates authored validation coverage; no current live-shop pass rate, real payment processing or physical-device result is claimed.",
  },
  bunnyBurrow: {
    projectName: "Bunny Burrow",
    headline: "Designing a local-first focus companion that recovers gracefully.",
    problem: "A browser focus timer must cope with interrupted sessions, offline access and device restrictions without losing progress or pretending that background execution is guaranteed.",
    contribution: "I built a focus companion with a separately testable timer model, saved deadlines and progress, configurable focus/break cycles, audio, local backup and restore, and service-worker caching for offline files and audio.",
    tools: ["HTML", "CSS", "JavaScript", "localStorage", "Service Worker", "HTML audio", "Media Session"],
    evidence: ["Pure timer model and model tests for restoration, cycles and history expiry", "Versioned offline asset cache with audio byte-range handling", "Local JSON backup/restore and deadline-based session recovery"],
    outcome: "The app supports focus sessions and device-local progress with recovery after reopening. Detailed history expires after 24 hours while summary progress remains. Notifications and background playback are best-effort browser features, not guaranteed closed-app alarms.",
  },
} satisfies Record<string, ProjectCaseStudy>;

export const pinkLoopCaseStudyProject: CaseStudyProject = {
  name: "Pink Loop e2e", category: "End-to-end validation",
  code: "https://github.com/charbileigh/Pink-loop-end-2-end-e-commerce-test-solution",
  caseStudyPath: "/projects/pink-loop",
};

export const bunnyBurrowCaseStudyProject: CaseStudyProject = {
  name: "Bunny Burrow", category: "Local-first product design",
  demo: "https://charbileigh.github.io/Bunny-burrow/",
  code: "https://github.com/charbileigh/Bunny-burrow",
  caseStudyPath: "/projects/bunny-burrow",
};

export const projectCategories = ["All", "Testing", "Tools"] as const;
export type ProjectCategory = Exclude<(typeof projectCategories)[number], "All">;

export type IndexProject = {
  name: string;
  blurb: string;
  cvSummary: string;
  category: ProjectCategory;
  caseStudyPath?: CaseStudyPath;
  links: { label: string; href: string }[];
};

export const indexProjects: IndexProject[] = [
  {
    name: "Pink Loop e2e",
    caseStudyPath: "/projects/pink-loop",
    blurb: "Playwright tests that follow an online shop journey from catalogue to checkout.",
    cvSummary: "End-to-end workflow validation",
    category: "Testing",
    links: [
      {
        label: "Code",
        href: "https://github.com/charbileigh/Pink-loop-end-2-end-e-commerce-test-solution",
      },
    ],
  },
  {
    name: "Petal Cases",
    blurb: "A test-case builder with CSV export for clear, reusable checks.",
    cvSummary: "Reusable test cases & CSV export",
    category: "Testing",
    links: [
      { label: "Demo", href: "https://charbileigh.github.io/Petal-cases-case-creation/" },
      { label: "Code", href: "https://github.com/charbileigh/Petal-cases-case-creation" },
    ],
  },
  {
    name: "Bunny Burrow",
    caseStudyPath: "/projects/bunny-burrow",
    blurb: "An offline Pomodoro timer that remembers a session.",
    cvSummary: "Offline focus timer",
    category: "Tools",
    links: [
      { label: "Demo", href: "https://charbileigh.github.io/Bunny-burrow/" },
      { label: "Code", href: "https://github.com/charbileigh/Bunny-burrow" },
    ],
  },
];

export const toolbox: { group: string; items: string[] }[] = [
  {
    group: "Analysis",
    items: ["Requirements", "Process mapping", "Data flows", "Functional specs", "Acceptance criteria"],
  },
  {
    group: "Development & data",
    items: ["SQL", "PostgreSQL", "MariaDB", "Python", "JavaScript", "Bash", "REST APIs", "DevExpress", "Git", "UML / BPMN", "Agile Scrum"],
  },
  {
    group: "Quality & support",
    items: [
      "Robot Framework",
      "Integration testing",
      "Regression testing",
      "UAT",
      "Log investigation",
      "Incident triage",
      "Release verification",
    ],
  },
  {
    group: "AI delivery",
    items: ["Client use cases", "Proofs of concept", "Platform agents", "Reusable prompts", "Output evaluation"],
  },
];

/** Search public project names and descriptions within the selected category. */
export function findProjects(query: string, category: (typeof projectCategories)[number]) {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return indexProjects.filter((project) => {
    if (category !== "All" && project.category !== category) return false;
    const text = `${project.name} ${project.blurb} ${project.category}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
}

export const credentials = [
  "ISTQB Certified Tester (Foundation Level)",
  "ECSA Candidate Engineer in Computer Engineering",
];

export const expertise: { area: string; items: string[] }[] = [
  {
    area: "Solution consulting",
    items: ["Requirements analysis", "Stakeholder discovery", "Solution design", "Scope definition", "Functional specifications", "Technical documentation"],
  },
  {
    area: "Platform & process design",
    items: ["Workflow configuration", "Business-process analysis", "Data-flow design", "Implementation support", "Operational readiness", "Continuous improvement"],
  },
  {
    area: "Data & integration",
    items: ["SQL and databases", "REST API validation", "Integration analysis and testing", "Data-quality checks", "Migration validation", "High-volume platform data"],
  },
  {
    area: "Quality & delivery",
    items: ["Quality assurance", "UAT and acceptance testing", "Test automation", "Agile and SDLC", "Release validation", "Cross-functional delivery"],
  },
];

/** One homepage view of expertise and its supporting tools; CV facts stay separate. */
export const expertiseAndTools = [
  { area: "Systems analysis & solution design", items: expertise[0]?.items ?? [], tools: ["Process mapping", "Data flows", "Acceptance criteria", "UML / BPMN"] },
  { area: "Platform & process design", items: expertise[1]?.items ?? [], tools: ["DevExpress", "Agile Scrum"] },
  { area: "Data & integration", items: expertise[2]?.items ?? [], tools: ["SQL", "PostgreSQL", "MariaDB", "Python", "JavaScript", "Bash", "Git"] },
  { area: "Quality & delivery", items: expertise[3]?.items ?? [], tools: ["Robot Framework", "Integration testing", "Regression testing", "Log investigation", "Incident triage"] },
  { area: "AI delivery", items: toolbox.find(group => group.group === "AI delivery")?.items ?? [], tools: [] },
];

export const currentRole = {
  company: "Digitata Networks",
  title: "Technical Systems Analyst",
  period: "Mar 2026 – present",
  summary:
    "I work with clients, developers, QA and operations teams to agree on scope and follow changes through configuration, testing, deployment and post-release validation.",
  scope: [
    {
      title: "Requirements and solution design",
      body: "I translate business and technical requirements into functional specifications and turn BPMN processes into configurable application workflows for telecoms and IoT platforms. I map integrations and data flows to find gaps and define dependencies before we design the solution.",
    },
    {
      title: "AI product delivery",
      body: "Collaborate with clients and developers to define AI use cases, configure agents and reusable skills, establish access restrictions and evaluate outputs through proofs of concept.",
    },
    {
      title: "Testing and release quality",
      body: "I validate system behaviour, data and integrations with PostgreSQL, REST API checks, functional tests and regression tests. I investigate defects and verify fixes against the original business requirements.",
    },
    {
      title: "Production support and automation",
      body: "When an application issue is escalated, I use SQL, system logs and API checks to trace the root cause and help resolve it. I also write scripts, automate repeatable checks and improve processes to reduce manual work and make systems more reliable.",
    },
    {
      title: "Reusable AI prompts and skills",
      body: "I create and refine prompts and skills for structured analysis, writing and review. I check their outputs for accuracy, consistency and whether they suit the task.",
    },
  ],
};

export const previousRoles = [
  {
    title: "Technical Support & Quality Assurance Analyst",
    company: "Digitata Networks",
    period: "Jan 2023 – Mar 2026",
    body: "I supported telecoms and IoT platforms through investigation, solution validation, deployment and operational maintenance.",
    highlights: [
      "Used SQL, PostgreSQL and MariaDB to validate data, investigate backend behaviour and run data-quality and migration checks.",
      "Validated REST API integrations and end-to-end behaviour across connected applications and platform components.",
      "Wrote test cases from business and functional requirements; ran functional, integration, regression, system and acceptance testing.",
      "Built Robot Framework suites and Python and Bash scripts to automate repeatable checks, improve coverage and cut manual effort.",
      "Documented defects and findings clearly and worked with cross-functional teams to deliver stable releases.",
    ],
    taskTitles: ["Data validation and investigation", "API and integration testing", "Test design and execution", "Automation and coverage", "Defect reporting and delivery"],
  },
  {
    title: "Junior Software Developer",
    company: "Digitata Networks",
    period: "Nov 2022 – Jan 2023",
    body: "Developed and maintained enterprise application functionality with JavaScript, SQL, PostgreSQL and Git, turning requirements into queries and enhancements alongside QA and business teams.",
    taskTitles: ["Application development"],
  },
  {
    title: "Graduate Engineer — IoT/M2M Platforms & Cybersecurity",
    company: "MTN South Africa",
    period: "2022",
    body: "Supported enterprise IoT and machine-to-machine platform operations, troubleshooting, monitoring and service assurance, with exposure to telecoms architecture and cybersecurity operations.",
    taskTitles: ["Platform operations and service assurance"],
  },
  {
    title: "Junior Full Stack Developer",
    company: "MethodData",
    period: "Dec 2021 – May 2022",
    body: "Built and maintained web applications across frontend, backend, REST API and database components, and supported integrations, debugging, QA and deployment in an Agile team.",
    taskTitles: ["Full-stack development and delivery"],
  },
  {
    title: "New Venture Support Intern",
    company: "UCT Research Contracts & Innovation",
    period: "Jul – Nov 2021",
  },
  { title: "Asset Care Engineering Intern", company: "Pragma Global", period: "Jun – Jul 2019" },
] as { title: string; company: string; period: string; body?: string; highlights?: string[]; taskTitles?: string[] }[];

export const suggestedQuestions = [
  "Can you give me a concise overview of your professional background?",
  "What AI work do you do in your current role?",
  "Which project should I review first, and what does it demonstrate?",
  "Can you walk me through how you investigate a production issue?",
  "Which qualifications have you completed, and what are you studying now?",
];

const fallbackAnswer =
  "Try asking about my roles, tools, education or projects. For anything else, you can reach me at chabi.seopa@gmail.com.";

/** Picks the best-matching answer from public portfolio facts. Runs fully in the browser. */
export function answerQuestion(question: string): string {
  const words = question.trim().toLowerCase();
  const tokens = words.split(/[^a-z0-9]+/);
  let bestScore = 0;
  let reply = fallbackAnswer;
  for (const topic of guideTopics) {
    const score = topic.terms.reduce((total, term) => {
      const matches = term.length <= 2 ? tokens.includes(term) : words.includes(term);
      return total + (matches ? term.length : 0);
    }, 0);
    if (score > bestScore) {
      bestScore = score;
      reply = topic.answer;
    }
  }
  return reply;
}
