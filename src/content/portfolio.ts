import { guideTopics } from "./guide-topics";

export const profile = {
  fullName: "Mmasechaba Justicia Francesca Seopa",
  firstName: "Mmasechaba",
  rest: "Justicia Francesca Seopa",
  nickname: "Chabi",
  role: "Technical Systems Analyst",
  summary: "Technical Systems Analyst with over four years of experience across software development, systems analysis, quality assurance and enterprise platform support within telecommunications and IoT. I translate client requirements into technical solutions, design workflows, validate integrations and contribute to the configuration, implementation and evaluation of AI-enabled solutions.",
  careerGoal: "Forward deployed AI engineering and solutions architecture",
  location: "Johannesburg, South Africa",
  email: "chabi.seopa@gmail.com",
  linkedin: "https://linkedin.com/in/chabi-seopa",
  github: "https://github.com/charbileigh",
  goodreads: "https://www.goodreads.com/user/show/34216723-chabi",
  instagram: "https://www.instagram.com/chabi_francesca/",
};

export const portfolioNarrative = {
  personality: "Serious about systems. A little playful about everything else.",
  projectInvitation: "A little curiosity. A lot of working code.",
  spaceshipNote: "A small detour before the deep dive.",
  scrollInvitation: "Good things below. No space suit required.",
  contactSignOff: "Earth to Chabi.",
  introduction: [
    "I’m a Technical Systems Analyst with over four years of experience in software development and quality assurance across enterprise telecommunications and IoT platforms.",
    "I work with clients and engineering teams to understand business problems and turn requirements into working software features. My work includes designing workflows, investigating data, validating integrations and extending platform functionality through configuration and custom SQL, Python or JavaScript logic. I take features from solution design through implementation, testing, user demonstrations, deployment and ongoing maintenance.",
    "I’m also expanding my work into AI agent configuration, integration and evaluation.",
  ],
  supporting: "Practical testing and product-development projects, with source code and live demos where available.",
  background: "My long-term goal is to pursue a career in forward deployed AI engineering and solutions architecture. I want to work directly with clients to understand their organisational challenges, drawing on my experience in systems analysis, software engineering and data to design, build and integrate AI solutions into existing enterprise systems and evaluate their impact.",
};

export type CaseStudyPath = "/projects/petal-trace" | "/projects/rose-query" | "/projects/bunny-burrow";

export const professionalAiCaseStudy = {
  title: "Enterprise AI Configuration for Platform Navigation and Information Retrieval",
  problem: "Users often had a record reference but didn’t know which screen to open. Finding a single update meant navigating several menus and searching through large sets of records.",
  contributions: [
    "I worked with clients and developers to identify the AI use case and translate business requirements into a working proof of concept.",
    "I configured the agent’s instructions and developed reusable skills to help users find screens and look up records, with guardrails and access restrictions for each type of user.",
    "I evaluated responses for accuracy and relevance against the information in the platform and checked what users with different permissions could see.",
    "I worked with developers on the prototype and demonstrated the AI-assisted workflow to users.",
  ],
  outcome: "The working prototype let users start with a question in plain language. They could find the right screen or retrieve information without knowing the menu structure in advance.",
  example: {
    label: "Illustrative example · Fictional request and intended behaviour, not a transcript or measured test results.",
    request: "I have the reference for Project A. Where can I check its latest update?",
    responses: [
      { title: "A user with access", body: "Show where to find Project A and return its recorded update." },
      { title: "A user without access", body: "Keep restricted details out of the reply and any summary." },
      { title: "An unclear reference", body: "Ask the user to clarify before showing a record." },
    ],
  },
  evaluation: "I would compare how long it takes to find the correct record with and without the assistant. I’d also check how often users get it right on the first try and whether any reply exposes restricted details.",
  extensionsIntro: "These are ideas for future work. My prototype focused on navigation and information retrieval.",
  extensions: [
    { title: "Milestone delays", body: "Flag overdue steps and draft a revised date for the project manager to review." },
    { title: "Spreadsheet checks", body: "Match columns to the right fields and flag invalid rows before import." },
    { title: "Questions across projects", body: "Summarise delayed work across the projects a user can access and link to the supporting records." },
  ],
  otherExtensions: [
    { title: "Access requests", body: "Suggest a role based on the person’s responsibilities and send the request to an administrator for approval." },
    { title: "Equipment setup", body: "Draft a list of equipment for a project and highlight any items that conflict with its requirements." },
    { title: "Data quality", body: "Find duplicate records, inconsistent dates and stalled work. Suggest a correction for review." },
    { title: "Incident triage", body: "Group related errors and failed tasks into a draft incident report for a support engineer." },
    { title: "Custom views", body: "Turn a question into a draft table or dashboard that the user can check before saving." },
    { title: "Completion forecasts", body: "Use past work to estimate when a milestone might be reached and explain the basis for the estimate." },
    { title: "Workflow design", body: "Turn a process description into a draft workflow with steps, responsibilities and permissions for review." },
    { title: "Notification rules", body: "Turn a request into a draft alert rule that a person can test and approve before activation." },
  ],
  boundary: "Enterprise AI Navigator is my independent project. It uses fictional records and a simulated API.",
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
      "Fourteen automated rule tests run on GitHub, plus a scripted browser check of the dashboard",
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
  bunnyBurrow: {
    projectName: "Bunny Burrow",
    headline: "Turning a focus timer into a calm, task-centred daily routine.",
    problem: "A focus tool needs to make the next action clear, connect sessions to meaningful tasks and preserve progress when a browser tab is interrupted—without promising guaranteed background execution.",
    contribution: "I developed the current Bunny Burrow app at bunnyfocus.fun with separate Focus, Progress, Burrow and Settings pages. A pure TypeScript timer model handles deadlines, focus/break cycles, task-linked sessions, daily goals and rewards; React controls connect it to saved device state, a sound library and local backup/restore.",
    tools: ["React", "TypeScript", "TanStack Start", "Tailwind CSS", "localStorage", "HTML audio", "Web Audio", "Media Session"],
    evidence: ["Current live interface: focus timer, tasks, sound selection and a daily session goal", "Pure BurrowTimer model with deadline recovery, bounded task/history data and validated state restoration", "Progress page with daily and weekly totals, streaks, favourite companions and recent sessions", "Local JSON backup/restore with compatibility mappings for earlier state versions"],
    outcome: "The current app brings focus, tasks, sounds and progress into one device-local experience. Detailed sessions and earned companions expire after 24 hours while summary totals remain. This case study reflects the current live interface and inspected source, not a measured productivity improvement or a freshly executed app test suite. Offline caching and reliable closed-app alarms are not established for this version.",
  },
} satisfies Record<string, ProjectCaseStudy>;

export const bunnyBurrowCaseStudyProject: CaseStudyProject = {
  name: "Bunny Burrow", category: "Local-first product design",
  demo: "https://bunnyfocus.fun/",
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
  /** Languages and main framework, taken from the project's public source code. */
  languages: string[];
  caseStudyPath?: CaseStudyPath;
  links: { label: string; href: string }[];
};

export const indexProjects: IndexProject[] = [
  {
    name: "Petal Cases",
    blurb: "A test-case builder with CSV export for clear, reusable checks.",
    cvSummary: "Reusable test cases & CSV export",
    category: "Testing",
    languages: ["HTML", "CSS", "JavaScript"],
    links: [
      { label: "Demo", href: "https://charbileigh.github.io/Petal-cases-case-creation/" },
      { label: "Code", href: "https://github.com/charbileigh/Petal-cases-case-creation" },
    ],
  },
  {
    name: "Bunny Burrow",
    caseStudyPath: "/projects/bunny-burrow",
    blurb: "A cosy focus companion with tasks, sound, daily goals and recoverable sessions.",
    cvSummary: "Focus timer, tasks & progress",
    category: "Tools",
    languages: ["TypeScript", "React", "CSS"],
    links: [
      { label: "Demo", href: "https://bunnyfocus.fun/" },
      { label: "Code", href: "https://github.com/charbileigh/Bunny-burrow" },
    ],
  },
];

/** What each project mainly demonstrates, in portfolio order. Shown on the homepage and given to the guide. */
export const projectCompetencies: { name: string; competency: string; secondary: string[]; path?: "/projects/enterprise-ai" | CaseStudyPath; href?: string }[] = [
  { name: "Enterprise AI Navigator", competency: "AI engineering and enterprise integration", secondary: ["Connecting AI to approved tools", "Handling follow-up questions", "Checking user permissions", "Evaluating and monitoring AI responses"], path: "/projects/enterprise-ai" },
  { name: "Petal Trace", competency: "Systems analysis and release decision support", secondary: ["Linking requirements, tests and defects", "Prioritising release risks", "Identifying affected requirements", "Automating business-rule checks"], path: "/projects/petal-trace" },
  { name: "Rose Query", competency: "SQL, data engineering fundamentals and application design", secondary: ["Modelling relational data", "Checking SQL answer accuracy", "Running SQL in the browser", "Integrating optional AI learning hints"], path: "/projects/rose-query" },
  { name: "Petal Cases", competency: "Test-case design and quality assurance", secondary: ["Writing clear test documentation", "Preparing reusable test cases", "Developing browser interfaces", "Exporting test cases to CSV"], href: "https://charbileigh.github.io/Petal-cases-case-creation/" },
  { name: "Bunny Burrow", competency: "Front-end engineering and product design", secondary: ["Building with React and TypeScript", "Managing focus sessions and tasks", "Saving progress on the device", "Validating and restoring backups"], path: "/projects/bunny-burrow" },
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
