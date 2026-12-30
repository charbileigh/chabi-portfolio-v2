export type GuideTopic = { terms: string[]; answer: string };

/** Recruiter prompts only; answers are grounded in the shared portfolio fact sheet. */
export const recruiterQuestionGroups = [
  {
    label: "Career & role fit",
    questions: [
      "Can you give me a concise overview of your professional background?",
      "How has your role progressed at Digitata Networks?",
      "What are your strongest skills for a client-facing technical role?",
      "Which industries and platforms have you supported?",
      "How did your engineering background lead into software and systems analysis?",
      "What is your long-term career goal, and what experience supports it?",
    ],
  },
  {
    label: "AI delivery & systems design",
    questions: [
      "What AI work do you do in your current role?",
      "How do you identify and scope an AI proof of concept?",
      "How do you evaluate AI prompts and outputs?",
      "How do your case studies demonstrate systems and process design?",
      "Which AI features are implemented, and which are only proposed?",
      "How would you safeguard and evaluate an AI feature before rollout?",
    ],
  },
  {
    label: "Projects & technical evidence",
    questions: [
      "Which project should I review first, and what does it demonstrate?",
      "How does Petal Trace connect requirements, test cases and defects?",
      "How does Rose Query check SQL answers without matching query text?",
      "What does Rose Query’s optional AI tutor actually do?",
      "What does Petal Cases show about your testing approach?",
      "How does Bunny Burrow connect focus sessions, tasks and progress?",
    ],
  },
  {
    label: "Delivery & problem-solving",
    questions: [
      "How do you turn a business request into testable requirements?",
      "Can you walk me through how you investigate a production issue?",
      "How do you validate API integrations and database behaviour?",
      "How do you approach regression testing and release verification?",
      "How have you automated repeatable checks?",
      "How do you collaborate with clients, developers, QA and operations to resolve defects and verify fixes?",
    ],
  },
  {
    label: "Education & research",
    questions: [
      "Which qualifications have you completed, and what are you studying now?",
      "Can you tell me about your Postgraduate Diploma in Disability Studies?",
      "What is your MCom research about?",
      "What have you published about generative AI?",
      "What does your GenAI Goes to Campus publication cover?",
      "How does your research explore testing and project success in Scrum?",
    ],
  },
  {
    label: "CV, credentials & contact",
    questions: [
      "How much professional experience do you have?",
      "Where are you based?",
      "How can I view or print your one-page CV?",
      "Where can I find your source code, demos and case studies?",
      "Which certifications do you hold?",
      "How can I contact you?",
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
    "answer": "My AI Product Delivery work includes collaborating with developers to translate requirements into AI proofs of concept. I configure AI agents, develop reusable skills, define guardrails and access restrictions, evaluate responses for accuracy and relevance, and demonstrate AI-assisted workflows to users. My anonymised professional example is Enterprise AI Configuration for Platform Navigation and Information Retrieval. I share only general contributions, not client identities, internal platform details or confidential applications."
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
    "answer": "I work with SQL, PostgreSQL, Python, JavaScript, Bash, REST APIs, DevExpress and Robot Framework."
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
      "forward deployed",
      "career goal",
      "long-term goal",
      "future goal",
      "aspiration"
    ],
    "answer": "My long-term goal is to pursue a career in forward deployed AI engineering and solutions architecture. I want to work directly with clients to understand their organisational challenges, drawing on my experience in systems analysis, software engineering and data to design, build and integrate AI solutions into existing enterprise systems and evaluate their impact."
  },
  {
    "terms": [
      "project",
      "petal trace",
      "rose query",
      "petal cases",
      "bunny burrow",
      "demo",
      "portfolio"
    ],
    "answer": "Petal Trace links requirements, test cases and defects and adds a rule-based release readiness view with a human approval decision; Rose Query combines SQL practice, result-based checking and optional AI clues; Petal Cases creates reusable test cases; and Bunny Burrow at bunnyfocus.fun combines a focus timer, tasks, sounds, daily goals and device-local progress with deadline-based session recovery."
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
