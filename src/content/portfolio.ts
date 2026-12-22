import { guideTopics } from "./guide-topics";

export const profile = {
  fullName: "Mmasechaba Justicia Francesca Seopa",
  firstName: "Mmasechaba",
  rest: "Justicia Francesca Seopa",
  nickname: "Chabi",
  role: "Technical Systems Analyst",
  careerGoal: "AI forward deployed engineer",
  location: "Johannesburg, South Africa",
  email: "chabi.seopa@gmail.com",
  linkedin: "https://linkedin.com/in/chabi-seopa",
  github: "https://github.com/charbileigh",
};

export const portfolioNarrative = {
  introduction: "I’m working toward AI forward deployed engineering: helping clients define the right problem, understand their data and deliver solutions they can trust. My five projects show that progression through requirements, SQL, testing and user-focused tools.",
  projects: "A five-project path toward AI forward deployed engineering: make requirements testable, understand client data, validate complete journeys, repeat checks and design around real user needs. These projects build delivery foundations; they are not AI systems.",
  supporting: "The next three projects extend the same path: end-to-end validation, repeatable evaluation and user-focused delivery.",
  background: "My path toward AI forward deployed engineering brings together requirements, data, testing and AI product delivery. The five projects follow that progression: Petal Trace makes requirements testable, Rose Query builds data understanding, Pink Loop e2e validates complete journeys, Petal Cases makes checks repeatable, and Bunny Burrow keeps the work grounded in a real user need.",
};

export type CaseStudyPath = "/projects/petal-trace" | "/projects/rose-query" | "/projects/pink-loop" | "/projects/bunny-burrow";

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
  careerLink: string;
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
  blurb: "A traceability board linking requirements, test cases and defects so coverage gaps are easier to see.",
  careerLink: "Turning client needs into testable requirements and clear evidence that a solution is ready.",
  cvSummary: "Requirements → testable delivery",
  demo: "https://charbileigh.github.io/Petal-trace-traceability-board/",
  code: "https://github.com/charbileigh/Petal-trace-traceability-board",
  cover: "trace",
  caseStudyPath: "/projects/petal-trace",
  tags: ["Traceability", "Coverage", "JavaScript"],
};

export const roseQueryProject: FeaturedProject = {
  name: "Rose Query",
  category: "SQL & data",
  blurb: "An in-browser SQL playground for inspecting a shop database, writing joins and checking the returned rows.",
  careerLink: "Building the data understanding needed to ground future AI solutions in a client’s actual data.",
  cvSummary: "SQL → data understanding",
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
  aiConnection: string;
};

export const projectCaseStudies = {
  petalTrace: {
    projectName: "Petal Trace",
    headline: "Making requirement coverage visible, from acceptance criteria to defects.",
    problem: "Requirements, test cases and defects can become disconnected, making it difficult to see what still needs testing or which defects affect a requirement.",
    contribution: "I built a browser-based board where requirements include acceptance criteria and priority, link to many test cases and surface defects through those tests. I also added search, coverage filters, browser persistence and JSON export.",
    tools: ["HTML", "CSS", "JavaScript", "Browser localStorage", "JSON"],
    evidence: [
      "Many-to-many links between requirements and test cases",
      "Coverage and open-defect summaries with explicit definitions",
      "Documented scripted checks covering creation, linking, calculations, results, defects and filtering",
    ],
    outcome: "The working demo gives a reviewer one place to find requirements without tests, inspect linked evidence and export a portable board snapshot. Coverage deliberately means having a linked test—not proof that the test passed.",
    aiConnection: "AI forward deployed engineering requires clear expected behaviour and honest evidence. Petal Trace is practice in connecting requirements to checks while communicating what the evidence does—and does not—prove.",
  },
  roseQuery: {
    projectName: "Rose Query",
    headline: "Making SQL exploration immediate, visible and safe to practise.",
    problem: "Exploring relational data and testing SQL usually requires database setup, adding friction when the goal is to understand tables, relationships and query results.",
    contribution: "I built a browser-only SQL playground around a fictional shop database, with a schema explorer, query editor, result tables and four guided challenges with hints and example answers.",
    tools: ["HTML", "CSS", "JavaScript", "SQLite", "sql.js / WebAssembly", "Web Workers"],
    evidence: [
      "Real SELECT, JOIN, aggregate and data-changing queries",
      "Four related tables: customers, products, orders and order items",
      "Multiple result sets, row counts, execution timing and an eight-second query timeout",
    ],
    outcome: "The working demo lets a user inspect schema, run real SQLite queries and immediately see returned rows or errors without an account or server database. Changes remain tab-local and disappear on refresh or reset.",
    aiConnection: "Forward deployed AI work depends on understanding data before proposing a solution. Rose Query builds that foundation through inspecting structure, joining related records and checking output rather than trusting a query blindly.",
  },
  pinkLoop: {
    projectName: "Pink Loop e2e",
    headline: "Validating a complete shopping journey with an independent test system.",
    problem: "A storefront can have individually working controls while the full catalogue-to-checkout journey still breaks. Browser presentation, inventory responses and environment-dependent authentication need different kinds of evidence.",
    contribution: "I built a standalone Playwright test repository with configurable target URLs, three viewport profiles, browser journey checks and direct inventory-chat API assertions. An opt-in scenario covers registration, fictional checkout and logout in PostgreSQL mode.",
    tools: ["TypeScript", "Playwright", "Chromium", "HTML reports", "Browser traces"],
    evidence: ["Catalogue, search, category, cart and fictional-payment assertions", "Theme persistence, inventory-chat UI and API checks", "Desktop, iPhone and iPad profiles with failure diagnostics"],
    outcome: "The repository provides repeatable checks and diagnostic artifacts for a separately running shop. It demonstrates authored validation coverage; no current live-shop pass rate, real payment processing or physical-device result is claimed.",
    aiConnection: "AI-enabled delivery still depends on the whole user journey. This project practises checking both user-visible behaviour and inventory-grounded responses, while keeping test infrastructure separate from the product.",
  },
  bunnyBurrow: {
    projectName: "Bunny Burrow",
    headline: "Designing a local-first focus companion that recovers gracefully.",
    problem: "A browser focus timer must cope with interrupted sessions, offline access and device restrictions without losing progress or pretending that background execution is guaranteed.",
    contribution: "I built a focus companion with a separately testable timer model, saved deadlines and progress, configurable focus/break cycles, audio, local backup and restore, and service-worker caching for offline files and audio.",
    tools: ["HTML", "CSS", "JavaScript", "localStorage", "Service Worker", "HTML audio", "Media Session"],
    evidence: ["Pure timer model and model tests for restoration, cycles and history expiry", "Versioned offline asset cache with audio byte-range handling", "Local JSON backup/restore and deadline-based session recovery"],
    outcome: "The app supports focus sessions and device-local progress with recovery after reopening. Detailed history expires after 24 hours while summary progress remains. Notifications and background playback are best-effort browser features, not guaranteed closed-app alarms.",
    aiConnection: "Forward deployed engineering starts with a real user need and honest constraints. Bunny Burrow demonstrates choosing a local-first solution, separating responsibilities and handling failure without adding AI where it is not needed.",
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
  careerLink: string;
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
    careerLink: "Practising end-to-end validation of AI-enabled workflows, not just isolated features.",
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
    careerLink: "Defining expected behaviour and repeatable checks for evaluating AI-enabled solutions.",
    cvSummary: "Repeatable evaluation & CSV export",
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
    careerLink: "Keeping technology decisions grounded in a real user need, even when AI is not needed.",
    cvSummary: "User-focused offline tool",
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
    const text = `${project.name} ${project.blurb} ${project.careerLink} ${project.category}`.toLowerCase();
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
    items: ["SQL and databases", "REST API integration", "Systems integration", "Data-quality checks", "Migration validation", "High-volume platform data"],
  },
  {
    area: "Quality & delivery",
    items: ["Quality assurance", "UAT and acceptance testing", "Test automation", "Agile and SDLC", "Release validation", "Cross-functional delivery"],
  },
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
      body: "I translate business and technical requirements for telecoms and IoT platforms into functional specifications and system changes. I map workflows, integrations and data flows to find gaps and define dependencies before we design the solution.",
    },
    {
      title: "AI product delivery",
      body: "I help clients identify use cases, define requirements and coordinate proofs of concept. I work with developers on AI agents built for the client’s platform.",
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

export const caseStudies = [
  {
    title: "From a request to a workflow",
    body: "I clarified the business rules, exceptions and data needs with the people involved, then mapped the workflow and wrote acceptance criteria the team could use to build and test it.",
  },
  {
    title: "Tracing a production issue",
    body: "I reproduced the reported behaviour, followed the API request to the database and compared the stored values with what appeared on screen. That gave the team a specific fault to investigate and a way to check the fix.",
  },
  {
    title: "Checking a release",
    body: "I reviewed the dependencies, tested the configuration and checked the API and database results. After deployment, I verified that the change behaved as expected.",
  },
];

export const suggestedQuestions = [
  "Give me a quick career overview",
  "How are you working toward AI engineering?",
  "Which project should I explore first?",
  "How do you solve production issues?",
  "What qualifications do you hold?",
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
