export type GuideTopic = { terms: string[]; answer: string };

/** Recruiter prompts only; answers are grounded in the shared portfolio fact sheet. */
export const recruiterQuestionGroups = [
  {
    label: "Career & fit",
    questions: [
      "Give me a 30-second overview of your background",
      "How does your experience prepare you for AI forward deployed engineering?",
      "What is your current role, and how has your career progressed?",
      "What are your strongest skills for a client-facing technical role?",
      "What AI work have you done, and what are you still building toward?",
      "Which industries have you worked in?",
    ],
  },
  {
    label: "Projects & evidence",
    questions: [
      "Which project should a recruiter look at first, and why?",
      "What did you build in Petal Trace, and what does coverage mean?",
      "How does Rose Query demonstrate your SQL and data skills?",
      "How do all five projects connect to your career goal?",
      "What do Pink Loop e2e and Petal Cases demonstrate?",
      "Why keep Bunny Burrow if your goal is AI engineering?",
    ],
  },
  {
    label: "Delivery & problem-solving",
    questions: [
      "How do you turn a client request into testable requirements?",
      "Give an example of how you investigate a production issue",
      "How do you validate integrations and data quality?",
      "How do you check a change before and after release?",
      "How do you work with clients, developers, QA and operations?",
      "How do you evaluate AI prompts and outputs?",
    ],
  },
  {
    label: "Education & practical details",
    questions: [
      "What qualifications have you completed, and what are you studying now?",
      "Tell me about your Postgraduate Diploma in Disability Studies",
      "What is your MCom research about?",
      "What have you published about generative AI?",
      "Which certifications do you hold?",
      "Where are you based, and how can I find your CV or contact you?",
    ],
  },
];

export const guideTopics: GuideTopic[] = [
  {
    "terms": [
      "publication",
      "publications",
      "published",
      "paper",
      "papers",
      "researchgate",
      "conference",
      "journal",
      "cited"
    ],
    "answer": "I have a publication: “GenAI Goes to Campus: A Narrative Literature Review of Benefits, Challenges and Policies”, presented at the African Conference on Information Systems and Technology in Kumasi, Ghana and virtual, in October 2026. It reviews thirty-one articles on how Generative AI shapes learning and administrative work in higher education. You can read it on ResearchGate."
  },
  {
    "terms": [
      "previous role",
      "last role",
      "former role",
      "previous job",
      "configuration engineer",
      "l2 support"
    ],
    "answer": "My previous role at Digitata Networks was Technical Support & Quality Assurance Analyst, from January 2023 to March 2026. I tested APIs and data, automated repeatable checks and investigated production issues."
  },
  {
    "terms": [
      "who",
      "current role",
      "job title",
      "what do you do",
      "technical systems analyst",
      "experience",
      "career",
      "work history"
    ],
    "answer": "I’m a Technical Systems Analyst at Digitata Networks. I analyse client requirements and system flows, support AI proofs of concept with development teams, validate integrations and investigate production issues. My background spans more than four years in software, QA, configuration and support."
  },
  {
    "terms": [
      "ai delivery",
      "ai agent",
      "ai work",
      "artificial intelligence",
      "client use case",
      "proof of concept",
      "proofs of concept",
      "ai product",
      "ai"
    ],
    "answer": "I help clients identify AI use cases and define what their platform needs. I coordinate proofs of concept and work with developers on platform-specific agents."
  },
  {
    "terms": [
      "prompt",
      "reusable skill",
      "ai skill",
      "review workflow",
      "output evaluation"
    ],
    "answer": "I create reusable AI prompts and skills for analysis, writing and review. I check the outputs for accuracy, consistency and suitability for the task."
  },
  {
    "terms": [
      "test",
      "qa",
      "quality",
      "robot framework",
      "automation",
      "regression",
      "acceptance"
    ],
    "answer": "I check functionality, data and integrations with PostgreSQL, REST APIs, functional tests and regression tests. I verify fixes against business requirements and use Robot Framework for repeatable checks."
  },
  {
    "terms": [
      "research",
      "study",
      "studying",
      "master",
      "mcom",
      "scrum",
      "dissertation"
    ],
    "answer": "I’m completing an MCom in Information Systems at the University of Cape Town. My research looks at how testing practices contribute to project success in Scrum."
  },
  {
    "terms": [
      "degree",
      "education",
      "qualification",
      "postgraduate",
      "diploma",
      "disability",
      "university",
      "bsc",
      "mechatronic"
    ],
    "answer": "I have a BSc in Mechanical and Mechatronic Engineering and a Postgraduate Diploma in Disability Studies from the University of Cape Town, where I’m also completing my MCom in Information Systems."
  },
  {
    "terms": [
      "certification",
      "certified",
      "istqb",
      "ecsa",
      "candidate engineer"
    ],
    "answer": "I’m an ISTQB Certified Tester (Foundation Level) and an ECSA Candidate Engineer in Computer Engineering."
  },
  {
    "terms": [
      "skill",
      "tool",
      "language",
      "sql",
      "python",
      "javascript",
      "bash",
      "devexpress",
      "api",
      "tech stack"
    ],
    "answer": "I work with SQL, PostgreSQL, MariaDB, Python, JavaScript, Bash, REST APIs, DevExpress and Robot Framework."
  },
  {
    "terms": [
      "requirement",
      "stakeholder",
      "workflow",
      "business analysis",
      "system analysis",
      "data flow"
    ],
    "answer": "I work with stakeholders to clarify business rules, map workflows and data flows, and document requirements and acceptance criteria that teams can build and test."
  },
  {
    "terms": [
      "production",
      "incident",
      "root cause",
      "telecom",
      "iot",
      "support"
    ],
    "answer": "In telecoms and IoT, I reproduce issues, trace requests and database records, and help teams verify fixes after release."
  },
  {
    "terms": [
      "project",
      "petal trace",
      "rose query",
      "pink loop",
      "petal cases",
      "bunny burrow",
      "forward deployed",
      "career goal",
      "demo",
      "portfolio"
    ],
    "answer": "My five projects show the foundations I’m building toward AI forward deployed engineering, not finished AI systems. Petal Trace turns requirements into testable checks; Rose Query develops SQL and data understanding; Pink Loop e2e validates a complete user journey; Petal Cases supports repeatable evaluation; and Bunny Burrow keeps delivery focused on an everyday user need."
  },
  {
    "terms": [
      "where",
      "location",
      "based",
      "johannesburg"
    ],
    "answer": "I’m based in Johannesburg, South Africa."
  },
  {
    "terms": [
      "contact",
      "email",
      "linkedin",
      "github",
      "reach",
      "hire"
    ],
    "answer": "You can email me at chabi.seopa@gmail.com. My GitHub and LinkedIn profiles are linked in the Contact section."
  }
];
