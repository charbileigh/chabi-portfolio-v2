export type SystemDiagramContent = {
  id: string;
  title: string;
  description: string;
  boundary: string;
  nodes: { title: string; lines: string[]; x: number; y: number }[];
  edges: { path: string; label: string; x: number; y: number }[];
  flows: string[];
};

export type ProjectSystem = {
  diagrams: SystemDiagramContent[];
  journey: string[];
  decisions: { title: string; body: string }[];
  limitations: string[];
  nextSteps: string[];
  sourceFiles: string[];
};

export const projectReviewDetails: Record<string, {
  capability: string;
  boundary: string;
  validation: { requirement: string; mechanism: string; review: string; limit: string }[];
}> = {
  "Petal Trace": {
    capability: "Requirements analysis, relationship modelling, risk-based release reporting and transparent quality evidence.",
    boundary: "Implemented single-browser board; coverage, test outcomes and release risk are separate measures, and approval is a recorded human decision. No shared account system or central database.",
    validation: [
      { requirement: "Keep requirements connected to test evidence", mechanism: "Requirements reference test IDs; defects reference tests, allowing traversal without duplicated records.", review: "Review a requirement with several tests and a test shared across requirements; inspect the defects reached through each link.", limit: "A relationship proves linkage, not that the requirement is satisfied." },
      { requirement: "Expose gaps without overstating quality", mechanism: "Coverage is derived from whether a requirement has a linked test; passing, failing and not-run remain independent test values.", review: "Compare an unlinked requirement with one linked to a failing or not-run test. Inspect coverage and outcome separately.", limit: "A fully linked board is not a release approval or a pass rate." },
      { requirement: "Turn test evidence into a release decision", mechanism: "Fixed rules combine requirement priority, linked test results and unresolved defects into Critical, High, Medium, Low or Verified, then derive a release signal, impact analysis and recommended actions.", review: "In the demo, change TC-003 to Passed and close BUG-001; REQ-002 becomes Verified and the counts update. Run the fourteen rule tests in readiness.test.js.", limit: "The signal advises only. A named person approves or holds, and the rules use fictional demo data." },
      { requirement: "Keep local edits recoverable", mechanism: "The board attempts browser storage on edits and provides JSON export; storage failure warns that changes are temporary.", review: "Inspect persistence, the export snapshot and the documented storage-failure path.", limit: "Export is portable evidence, not shared synchronisation or an implemented import workflow." },
    ],
  },
  "Rose Query": {
    capability: "Relational data reasoning, isolated execution, deterministic validation and bounded AI assistance.",
    boundary: "Implemented browser playground; optional local AI tutor in source. Static hosting uses written clues, and the checker—not the model—grades answers.",
    validation: [
      { requirement: "Practice edits must not affect grading", mechanism: "Exploration and checking use separate workers and separate SQLite databases. The checker starts from a fresh read-only seed.", review: "Modify the exploration data, then check a challenge against the reference seed. Inspect both workers’ responsibilities.", limit: "The grade describes the seeded sample, not the learner’s modified database." },
      { requirement: "Accept equivalent answers, not just matching text", mechanism: "Compare column position, values, duplicates and required ordering against the expected result.", review: "Use the twelve documented answer attempts to inspect alternative correct queries and common mistakes; the newly created Python exercise is evaluated separately.", limit: "Sample equivalence can miss errors that only appear in other data distributions." },
      { requirement: "Give a clue without transferring grading authority", mechanism: "Written feedback remains available; an explicitly requested optional generated clue uses minimised catalogue context and validated output.", review: "Inspect generated-versus-fallback labels, provider-failure handling and separation from answer checking.", limit: "Source tests simulate provider replies; live teaching quality and learning gains are not established." },
    ],
  },
  "Bunny Burrow": {
    capability: "Task-centred product design, typed state modelling and recoverable focus sessions.",
    boundary: "Current React/TypeScript app at bunnyfocus.fun; timer, tasks and progress stay on the device. No cross-device sync, measured productivity gain or verified offline cache is claimed.",
    validation: [
      { requirement: "Recover an interrupted session", mechanism: "BurrowTimer stores a deadline and advances elapsed focus/break transitions on hydration or visibility changes.", review: "Inspect start, pause, advance and the store hydration path; check a reopened focus session and repeated recovery.", limit: "Restored state is not evidence that an alert fired while the app was closed." },
      { requirement: "Connect focus time to tasks and goals", mechanism: "An active task receives a session count when focus completes; daily and weekly totals are derived from recent history plus retained summaries.", review: "Inspect active-task selection, completion accounting, daily goal and progress-page calculations.", limit: "Completed sessions measure timer activity, not task quality or improved wellbeing." },
      { requirement: "Keep saved state portable and bounded", mechanism: "Validated version-8 state accepts earlier versions; tasks and recent history are bounded. JSON backups are validated and restored running timers are paused.", review: "Inspect normalisation, 24-hour pruning, backup validation and legacy sound mappings.", limit: "State is device-local. Clearing site data without a backup loses progress; caching is not established." },
    ],
  },};

const horizontalEdges = [
  { path: "M280 140 H330", label: "input", x: 305, y: 123 },
  { path: "M565 140 H615", label: "state", x: 590, y: 123 },
  { path: "M732 190 V250 H162 V190", label: "results / recovery", x: 450, y: 240 },
];

/** Implementation-level explanations derived from the repository evidence below. */
export const projectImplementationDetails: Record<string, { title: string; body: string }[]> = {
  "Petal Trace": [
    { title: "Data model & relationship traversal", body: "Requirements store test-ID references rather than copies of test records. Tests can support several requirements, and each defect references one test. Reviewing a requirement therefore follows its linked test IDs to the associated defects; a shared test can expose the same defect risk on several requirements." },
    { title: "Derived coverage & independent test results", body: "Coverage is derived from whether a requirement has at least one linked test. A test’s passing, failing or not-run status is a separate value. This distinction keeps relationship completeness separate from execution evidence and prevents a fully linked board from being treated as a release approval." },
    { title: "Release-risk rules & human decision", body: "readiness.js is a set of pure functions with no page or storage access. Untested, failed or blocked tests and unresolved defects rate Critical at High priority, High at Medium and Medium at Low; tests that have simply not been run rate one step lower. Impact analysis lists every requirement reached by a failed or blocked test or an unresolved defect. A recorded decision stores a fingerprint of the evidence, so a later change marks it out of date, and approving with open risks requires a written reason." },
    { title: "Edit → save → render flow", body: "Board dialogs update the JavaScript model, which derives coverage and defect risk, attempts to save the model to localStorage and rerenders the board. Search and coverage filters help inspect that state; they do not create new test evidence." },
    { title: "Persistence failure & export boundary", body: "The petal-trace-v1 browser-storage entry holds the local board. If storage fails, edits are temporary and the app warns the reviewer to export. JSON export produces a portable snapshot, but import, delete, shared storage and central recovery are not implemented." },
  ],
  "Bunny Burrow": [
    { title: "Typed model and React store", body: "src/lib/burrow/model.ts contains the pure BurrowTimer and version-8 state. store.ts connects it to React through useSyncExternalStore, performs browser hydration and saves changes to localStorage. Focus, Progress, Burrow and Settings render the shared state rather than maintaining separate timers." },
    { title: "Deadline recovery and task accounting", body: "advance() compares the current time with a saved deadline, credits completed focus sessions, increments the active task and chooses the next break. Hydration catches up quietly; old completion events do not trigger overdue bells. Recovery is distinct from guaranteed background execution." },
    { title: "Bounded detail and retained totals", body: "Task titles are trimmed and limited; up to 50 tasks and 500 recent sessions are retained. After 24 hours, session details move into aggregate progress and earned companion entries expire. The Progress page derives daily/weekly totals, streaks and favourite companions or sounds." },
    { title: "Sound and backup boundaries", body: "audio.ts separates music, generated noise, preview and completion bells. The store handles audio unlock and Media Session controls. JSON restore validates the app, backup version and supported state version, maps legacy sounds and pauses a restored running countdown. Browser audio and notifications remain capability-dependent." },
  ],};

export const projectSystems: Record<string, ProjectSystem> = {
  "Petal Trace": {
    diagrams: [{
      id: "trace-runtime", title: "Petal Trace · runtime & data flow",
      description: "Current implementation: a single-browser traceability board. There is no API, shared database or account system.",
      boundary: "USER'S BROWSER · static HTML, CSS and JavaScript",
      nodes: [
        { title: "Board & dialogs", lines: ["Requirements, links, defects", "Search and coverage filters"], x: 45, y: 90 },
        { title: "JavaScript model", lines: ["requirements / tests / defects", "Coverage and release-risk rules"], x: 330, y: 90 },
        { title: "Local persistence", lines: ["localStorage: petal-trace-v1", "JSON snapshot export"], x: 615, y: 90 },
        { title: "Requirement", lines: ["id, title, priority", "tests[] references test IDs"], x: 45, y: 295 },
        { title: "Test", lines: ["id, title, steps, status", "Shared by many requirements"], x: 330, y: 295 },
        { title: "Defect", lines: ["id, title, status", "References one test ID"], x: 615, y: 295 },
      ],
      edges: [...horizontalEdges,
        { path: "M280 345 H330", label: "M:N", x: 305, y: 330 },
        { path: "M565 345 H615", label: "1:N", x: 590, y: 330 },
      ],
      flows: ["User edits a requirement or links a test through a dialog.", "The JavaScript model updates records, derives requirement coverage and finds defects through linked test IDs.", "The board rerenders after saving the model to localStorage; JSON export creates a portable file.", "Requirements and tests are many-to-many; a test can have multiple defects. Shared-test defects affect every linked requirement."],
    }],
    journey: ["Create a requirement with acceptance criteria and priority.", "Link existing tests or add a test from the requirement.", "Record test results independently of coverage and attach defects to tests.", "Read the release readiness dashboard: outstanding risks, affected requirements and recommended actions.", "Filter coverage gaps or risks, record an approve-or-hold decision, then export the board."],
    decisions: [
      { title: "Keep relationships explicit", body: "Test IDs form the links instead of copying test records into each requirement. This lets one test support several requirements and propagates related defects consistently." },
      { title: "Separate coverage from results", body: "Coverage counts requirements with at least one test. Passing, failing and not-run results remain separate, preventing a coverage percentage from implying release readiness." },
      { title: "Fixed rules advise; a person approves", body: "Release risk comes from a published matrix, so the same board always gives the same answer and each rating can be explained. The app never approves a release: a named reviewer records the decision, and accepting open risks needs a written reason." },
      { title: "Local-first simplicity", body: "Static files and browser storage make the demo easy to run without infrastructure. The trade-off is no cross-device sync, collaboration or central recovery." },
    ],
    limitations: ["Browser data can be cleared; storage failure makes edits temporary and the app asks users to export.", "JSON export is supported, but import and delete workflows are not implemented.", "Fictional portal requirements are demo data, not evidence of a deployed customer portal.", "The recorded decision is a typed name saved in one browser, not a verified identity or shared audit trail.", "Automated tests cover the release rules; the older editing features rely on scripted checks."],
    nextSteps: ["Proposed: validated import and explicit backup recovery.", "Proposed: only add shared storage, identity and audit history if multi-user review becomes a requirement."],
    sourceFiles: ["README.md", "app.js", "readiness.js", "readiness.test.js", "index.html"],
  },
  "Rose Query": {
    diagrams: [{
      id: "query-runtime", title: "Rose Query · editable SQL runtime",
      description: "Current implementation: SQL uses a Web Worker message boundary, not a network API. The editable SQLite database runs locally in WebAssembly; answer checking uses a separate database.",
      boundary: "BROWSER · main thread → worker → in-memory database",
      nodes: [
        { title: "Editor & schema UI", lines: ["app.js: SQL and result tables", "Run query / reset controls"], x: 45, y: 90 },
        { title: "SQL worker", lines: ["worker.js: sql.js / WASM", "Execute statements in order"], x: 330, y: 90 },
        { title: "Editable SQLite", lines: ["seed.js: fictional shop", "Tab-local changes only"], x: 615, y: 90 },
        { title: "Timeout recovery", lines: ["8s → terminate and reseed", "Keep SQL; do not auto-rerun"], x: 45, y: 295 },
        { title: "UI result rendering", lines: ["Up to 500 rows per result", "Full row count / timing"], x: 330, y: 295 },
        { title: "Refreshed schema", lines: ["Returned on success or error", "Earlier writes may remain"], x: 615, y: 295 },
      ],
      edges: [
        { path: "M280 140 H330", label: "SQL", x: 305, y: 123 },
        { path: "M565 140 H615", label: "execute", x: 590, y: 123 },
        { path: "M447 190 V295", label: "results", x: 490, y: 270 },
        { path: "M732 190 V295", label: "schema", x: 780, y: 270 },
        { path: "M330 345 H300 V225 H162 V190", label: "display", x: 260, y: 215 },
        { path: "M162 295 V250 H365 V190", label: "reboot on timeout", x: 220, y: 270 },
      ],
      flows: ["app.js sends SQL to worker.js with postMessage; sql.js executes against the editable in-memory sample database.", "Statements execute in sequence. A SQL error does not reset the database: earlier writes may remain, and the worker returns refreshed schema.", "The UI renders at most 500 rows per result set with full row counts and execution timing. This limits rendering, not query work.", "An eight-second timeout terminates the worker and reseeds the database. The editor keeps the SQL and does not automatically rerun it. Refresh and manual reset also restore the sample."],
    }, {
      id: "query-tutor", title: "Rose Query · checking & optional tutor",
      description: "Current implementation: a fresh read-only checker determines the result. GitHub Pages uses written clues; an optional local FastAPI service can request an extra AI clue. The model never grades or executes SQL.",
      boundary: "BROWSER CHECKING · OPTIONAL LOCAL SERVER / MODEL SERVICE",
      nodes: [
        { title: "Challenge & attempt", lines: ["app.js: Check answer", "challenges.json: reference"], x: 45, y: 90 },
        { title: "Read-only checker", lines: ["check.js: separate worker", "Fresh seed / query_only"], x: 330, y: 90 },
        { title: "Deterministic feedback", lines: ["Match / mismatch / error", "Written hints and clues"], x: 615, y: 90 },
        { title: "Explicit extra clue", lines: ["Challenge ID + mismatch", "No learner SQL or rows"], x: 45, y: 295 },
        { title: "Optional FastAPI", lines: ["tutor.py: /api/hint", "Written fallback on failure"], x: 330, y: 295 },
        { title: "Optional OpenAI", lines: ["hint_model.py: task + schema", "Validated, labelled clue"], x: 615, y: 295 },
      ],
      edges: [
        { path: "M280 140 H330", label: "attempt", x: 305, y: 123 },
        { path: "M565 140 H615", label: "compare", x: 590, y: 123 },
        { path: "M732 190 V235 H162 V295", label: "request follow-up only after mismatch", x: 450, y: 225 },
        { path: "M280 345 H330", label: "HTTP", x: 305, y: 330 },
        { path: "M565 345 H615", label: "context", x: 590, y: 330 },
        { path: "M732 395 V415 H162 V395", label: "AI clue or written fallback → UI", x: 450, y: 408 },
      ],
      flows: ["Check answer starts a separate worker with a fresh seed and PRAGMA query_only. It accepts one SELECT or WITH query and cannot change the editable playground database.", "The checker compares column count and position, values and duplicate rows. It ignores aliases and requires row order only for ordered challenges. A match applies only to the sample data.", "A mismatch gives written feedback and an optional extra clue. Errors and checker timeouts give retry feedback; they do not reset the editable database.", "GitHub Pages has written hints only. The optional local FastAPI service receives challenge ID and mismatch category; on an explicit extra-clue request it may call OpenAI with task, schema, mismatch and first hint—not learner SQL, result rows or the reference query.", "Validated generated clues are labelled AI clue · OpenAI. Unavailable, timed-out or rejected replies fall back to written clues; grading stays deterministic."],
    }, {
      id: "query-data", title: "Rose Query · relational data model",
      description: "Current fictional seed: customers place orders; order_items joins orders to products and records quantity and unit price. Arrows show one-to-many foreign-key relationships, not process steps.",
      boundary: "SQLITE SEED · FOREIGN KEYS ENABLED · FICTIONAL DATA",
      nodes: [
        { title: "customers", lines: ["PK id", "name, city, joined_on"], x: 45, y: 90 },
        { title: "orders", lines: ["PK id / FK customer_id", "ordered_on, status"], x: 330, y: 90 },
        { title: "order_items", lines: ["PK id / FK order_id", "FK product_id / qty / price"], x: 615, y: 90 },
        { title: "products", lines: ["PK id / name / category", "price, stock"], x: 615, y: 295 },
      ],
      edges: [
        { path: "M280 140 H330", label: "1:N", x: 305, y: 123 },
        { path: "M565 140 H615", label: "1:N", x: 590, y: 123 },
        { path: "M732 295 V190", label: "1:N", x: 770, y: 250 },
      ],
      flows: ["customers.id → orders.customer_id: one customer can place many orders.", "orders.id → order_items.order_id: one order can contain many line items.", "products.id → order_items.product_id: one product can appear in many line items. quantity and unit_price belong to the line item.", "The sample has twelve orders. Joining orders.id to customers.id incorrectly returns eight rows; joining orders.customer_id to customers.id links all twelve orders to their buyers."],
    }],
    journey: ["Inspect the shop schema and choose one of four challenges.", "Write SQL; Run query explores the editable database, while Check answer uses a separate fresh sample.", "Inspect the deterministic result and written feedback; request an extra clue if needed. AI clues require the optional configured local service.", "Revise and check again. A sample match is learning feedback, not proof of general correctness."],
    decisions: [
      { title: "Separate exploration from grading", body: "The editable worker permits data changes; the short-lived checker has a fresh read-only seed. Practice edits cannot contaminate challenge grading, but the checker does not evaluate the learner’s modified dataset." },
      { title: "Compare results, not query text", body: "Alternative SQL can be accepted when columns and values match, including duplicate rows and required ordering. This is stronger than string matching but still depends on one sample dataset." },
      { title: "AI assists; code decides", body: "Only an explicit follow-up clue can use the optional model. Deterministic checks keep authority over correctness; written clues preserve the static-hosting and no-key experience." },
    ],
    limitations: ["A matching answer may fail on another dataset; sample equivalence is not universal SQL correctness.", "Editable multi-statement runs are not automatically transactional. SQL errors may preserve earlier writes; runtime timeouts reset the sample and lose edits.", "The 500-row display cap does not bound total database computation; both workers have eight-second deadlines.", "GitHub Pages cannot run the Python tutor. The optional local API has no user authentication or usage quotas and is not presented as a production paid service.", "Generated clues cannot see the learner’s exact SQL mistake. Source tests simulate provider replies; live teaching quality and learning outcomes are not established."],
    nextSteps: ["Proposed: test answer equivalence across additional seeds, including duplicates, empty tables and null values.", "Proposed: add transaction exercises and clearer warnings before destructive exploration queries.", "Proposed: pilot tutor quality against written hints before considering hosted AI access; keep the no-AI path intact."],
    sourceFiles: ["README.md", "app.js", "worker.js", "check.js", "seed.js", "challenges.json", "tutor.py", "hint_model.py", "tests/attempts.json", "tests/test_playground.py", "tests/test_tutor.py"],
  },
  "Bunny Burrow": {
    diagrams: [{
      id: "burrow-runtime", title: "Bunny Burrow · focus, tasks and progress",
      description: "Current app at bunnyfocus.fun: React pages share a browser store and a pure TypeScript timer model. Saved progress is device-local; no offline service-worker cache is established by the inspected current source.",
      boundary: "USER'S BROWSER · React / TypeScript · device-local state",
      nodes: [
        { title: "Four app pages", lines: ["Focus / Progress / Burrow", "Settings and shared controls"], x: 45, y: 90 },
        { title: "Browser store", lines: ["store.ts: actions / hydration", "React external-store snapshot"], x: 330, y: 90 },
        { title: "Pure timer model", lines: ["model.ts: deadlines / cycles", "Tasks, rewards and totals"], x: 615, y: 90 },
        { title: "Local saved state", lines: ["localStorage: version 8", "Validated JSON backup"], x: 330, y: 295 },
        { title: "Audio and browser APIs", lines: ["Sound library / bells / noise", "Media Session / notifications"], x: 615, y: 295 },
      ],
      edges: [
        { path: "M280 140 H330", label: "actions", x: 305, y: 123 },
        { path: "M565 140 H615", label: "update", x: 590, y: 123 },
        { path: "M447 190 V295", label: "save / restore", x: 505, y: 260 },
        { path: "M732 190 V295", label: "events", x: 770, y: 260 },
        { path: "M447 90 V55 H162 V90", label: "snapshot → render", x: 300, y: 42 },
      ],
      flows: ["Focus, Progress, Burrow and Settings read the same store snapshot.", "Controls invoke store actions; the pure timer model updates deadlines, cycles, tasks and rewards.", "The store saves versioned device state, refreshes the view and coordinates sounds and browser alerts.", "On reopening, hydration validates saved state and advances elapsed transitions quietly.", "The Progress page combines recent sessions and retained summary totals; backups validate prior versions and pause restored running timers."],
    }],
    journey: ["Choose a task, focus rhythm, companion and sound.", "Start or pause a focus session; completion credits the active task and moves into a break.", "Review today's goal, weekly totals, recent sessions and earned companions.", "Adjust Settings or export a local backup; reopen to recover saved deadlines."],
    decisions: [
      { title: "One model across four pages", body: "The pure TypeScript model owns timer and progress rules; the browser store connects those rules to React pages, persistence and sound." },
      { title: "Recover quietly after interruption", body: "Saved deadlines support catch-up. Hydration does not play overdue completion bells, and auto-starting another focus session is limited after an absence." },
      { title: "Retain totals, expire detail", body: "After 24 hours, individual sessions become aggregate totals and earned companion entries expire. Task and history limits keep local detail bounded." },
    ],
    limitations: ["Progress stays on the device; clearing site data loses it unless a backup exists.", "Browser suspension can delay sound and alerts. Closed-app alarms and current offline caching are not verified.", "Inspected implementation and the live interface are evidence of features, not a current full test pass rate, physical-device result or measured productivity gain."],
    nextSteps: ["Proposed: retain dated timer, restoration, backup and physical-phone audio checks.", "Proposed: verify offline requirements and caching before advertising offline readiness.", "Proposed: evaluate task clarity and progress usefulness with users before claiming benefits."],
    sourceFiles: ["src/lib/burrow/model.ts", "src/lib/burrow/store.ts", "src/lib/burrow/audio.ts", "src/lib/burrow/catalog.ts", "src/routes/index.tsx", "src/routes/progress.tsx", "src/routes/burrow.tsx", "src/routes/settings.tsx"],
  },
};
