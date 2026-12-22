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

const horizontalEdges = [
  { path: "M280 140 H330", label: "input", x: 305, y: 123 },
  { path: "M565 140 H615", label: "state", x: 590, y: 123 },
  { path: "M732 190 V250 H162 V190", label: "results / recovery", x: 450, y: 240 },
];

export const projectSystems: Record<string, ProjectSystem> = {
  "Petal Trace": {
    diagrams: [{
      id: "trace-runtime", title: "Petal Trace · runtime & data flow",
      description: "Current implementation: a single-browser traceability board. There is no API, shared database or account system.",
      boundary: "USER'S BROWSER · static HTML, CSS and JavaScript",
      nodes: [
        { title: "Board & dialogs", lines: ["Requirements, links, defects", "Search and coverage filters"], x: 45, y: 90 },
        { title: "JavaScript model", lines: ["requirements / tests / defects", "Derived coverage and risk"], x: 330, y: 90 },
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
    journey: ["Create a requirement with acceptance criteria and priority.", "Link existing tests or add a test from the requirement.", "Record test results independently of coverage and attach defects to tests.", "Filter coverage gaps or open-defect risks, then export the board."],
    decisions: [
      { title: "Keep relationships explicit", body: "Test IDs form the links instead of copying test records into each requirement. This lets one test support several requirements and propagates related defects consistently." },
      { title: "Separate coverage from results", body: "Coverage counts requirements with at least one test. Passing, failing and not-run results remain separate, preventing a coverage percentage from implying release readiness." },
      { title: "Local-first simplicity", body: "Static files and browser storage make the demo easy to run without infrastructure. The trade-off is no cross-device sync, collaboration or central recovery." },
    ],
    limitations: ["Browser data can be cleared; storage failure makes edits temporary and the app asks users to export.", "JSON export is supported, but import and delete workflows are not implemented.", "Fictional portal requirements are demo data, not evidence of a deployed customer portal."],
    nextSteps: ["Proposed: validated import and explicit backup recovery.", "Proposed: only add shared storage, identity and audit history if multi-user review becomes a requirement."],
    sourceFiles: ["README.md", "app.js", "index.html"],
  },
  "Rose Query": {
    diagrams: [{
      id: "query-runtime", title: "Rose Query · execution boundary",
      description: "Current implementation: queries cross a Web Worker message boundary, not a network API. SQLite runs locally in WebAssembly.",
      boundary: "USER'S BROWSER · main thread and worker",
      nodes: [
        { title: "Editor & schema UI", lines: ["SQL input / guided challenges", "Results and execution status"], x: 45, y: 90 },
        { title: "Worker message handler", lines: ["run / reset → postMessage", "sql.js + WebAssembly"], x: 330, y: 90 },
        { title: "In-memory SQLite", lines: ["Fictional shop seed", "Edits live only in this tab"], x: 615, y: 90 },
        { title: "Main-thread safeguard", lines: ["8-second query timeout", "Terminate and reboot worker"], x: 45, y: 295 },
        { title: "Result payload", lines: ["columns, values, row count", "timing, schema, modified"], x: 330, y: 295 },
        { title: "Relational model", lines: ["customers → orders → items", "products → order_items"], x: 615, y: 295 },
      ],
      edges: [
        { path: "M280 140 H330", label: "SQL", x: 305, y: 123 },
        { path: "M565 140 H615", label: "exec", x: 590, y: 123 },
        { path: "M732 190 V250 H162 V190", label: "worker results / schema", x: 450, y: 240 },
        { path: "M447 190 V295", label: "response", x: 490, y: 280 },
      ],
      flows: ["The editor sends SQL to worker.js with postMessage.", "The worker loads sql.js and the bundled WebAssembly engine, then creates a seeded in-memory database.", "SQLite executes statements and returns result sets, row counts, timing and refreshed schema to the UI.", "After eight seconds the main thread terminates the worker and restores the seed. Refresh or reset also loses tab-local changes.", "customers.id links to orders.customer_id; orders.id and products.id link to order_items.order_id and product_id."],
    }],
    journey: ["Inspect tables and columns in the schema explorer.", "Write SQL or load a guided challenge example.", "Execute and inspect returned rows, errors and timing.", "Try joins or data changes; reset to restore the fictional shop."],
    decisions: [
      { title: "Real SQL without a server", body: "SQLite in WebAssembly supports real joins, aggregates and updates without accounts or database setup. It is a learning environment, not a connection to client data." },
      { title: "Isolate query work", body: "The worker keeps SQL execution off the UI thread. A main-thread deadline can terminate an expensive query, at the cost of resetting all database changes." },
      { title: "Bound displayed results", body: "Each result displays at most 500 rows, while its row count reflects all rows processed. This bounds the rendered table, not the query's full work." },
    ],
    limitations: ["A multi-statement run is not automatically transactional: earlier changes may remain after a later error.", "Guided challenges provide hints and examples, not automatic grading.", "Worker/WebAssembly assets require HTTP hosting; opening index.html as a file is unsupported."],
    nextSteps: ["Proposed: add explicit transaction examples and clearer destructive-query guidance.", "Proposed: evaluate query cancellation that preserves data before expanding to larger datasets."],
    sourceFiles: ["README.md", "app.js", "worker.js", "seed.js"],
  },
  "Pink Loop e2e": {
    diagrams: [{
      id: "loop-runtime", title: "Pink Loop e2e · test-system boundary",
      description: "Current implementation: an independent Playwright repository targets an already-running storefront. This diagram describes the test system, not unverified storefront internals.",
      boundary: "TEST RUNNER → EXTERNAL APPLICATION UNDER TEST",
      nodes: [
        { title: "Run configuration", lines: ["BASE_URL selects environment", "EXTERNAL_AUTH opt-in"], x: 45, y: 90 },
        { title: "Playwright runner", lines: ["Desktop / phone / tablet", "Browser and API assertions"], x: 330, y: 90 },
        { title: "Running Pink Loop shop", lines: ["UI and /api/chat", "Optional PostgreSQL mode"], x: 615, y: 90 },
        { title: "Failure diagnostics", lines: ["HTML report / screenshots", "Retry traces / failure videos"], x: 330, y: 295 },
      ],
      edges: [
        { path: "M280 140 H330", label: "config", x: 305, y: 123 },
        { path: "M565 140 H615", label: "HTTP", x: 590, y: 123 },
        { path: "M732 190 V245 H520 V190", label: "responses → assertions", x: 635, y: 230 },
        { path: "M447 190 V295", label: "artifacts", x: 490, y: 280 },
      ],
      flows: ["BASE_URL points the suite at a running local or deployed storefront; the suite does not start the app.", "Playwright runs general browser checks across desktop Chromium, iPhone 13 and iPad Pro 11 profiles.", "Browser assertions exercise catalogue, cart, theme and inventory chat; request assertions check /api/chat.", "EXTERNAL_AUTH=1 enables the PostgreSQL-mode registration, fictional checkout and logout scenario, which creates a unique test account and order.", "The configuration records an HTML report, failure screenshots/videos and traces on first retry. In CI it allows two workers and two retries."],
    }],
    journey: ["Install the standalone test repository's dependencies and Chromium.", "Point BASE_URL at the intended running shop.", "Run general viewport and API checks; opt into external authentication only in an appropriate test environment.", "Inspect report and failure artifacts before deciding whether the tested journey meets expectations."],
    decisions: [
      { title: "Separate product and validation", body: "The test repository has its own dependencies and history. BASE_URL decouples it from how the storefront is started or hosted." },
      { title: "Use UI and API evidence", body: "Browser checks confirm visible journeys; direct request checks examine input rejection and inventory responses. Neither alone proves the whole system correct." },
      { title: "Gate environment-dependent writes", body: "The authentication scenario is explicitly enabled with EXTERNAL_AUTH=1. It creates an account and fictional order, so it belongs in an authorised test environment, not a casual production smoke run." },
    ],
    limitations: ["Viewport profiles emulate devices; they are not physical-phone checks.", "The portfolio records authored checks, not a current passing run against a live shop.", "No workflow file was found in the inspected repository, despite README CI instructions; automated CI execution is not claimed."],
    nextSteps: ["Proposed: add a versioned CI workflow and retain a dated baseline report.", "Proposed: expand negative paths and test-data cleanup without introducing real payments."],
    sourceFiles: ["README.md", "playwright.config.ts", "tests/catalogue.spec.ts", "tests/theme-and-chat.spec.ts", "tests/auth-checkout.spec.ts", "tests/responsive.spec.ts"],
  },
  "Bunny Burrow": {
    diagrams: [{
      id: "burrow-runtime", title: "Bunny Burrow · local-first system",
      description: "Current implementation: a browser PWA with a pure timer model, local saved state and a separate offline asset cache. No server synchronises user progress.",
      boundary: "USER'S DEVICE · browser / installed PWA",
      nodes: [
        { title: "Timer & audio UI", lines: ["app.js / mobile.js", "Controls and Media Session"], x: 45, y: 90 },
        { title: "Pure timer model", lines: ["timer.js: saved deadlines", "Recovery, cycles, progress"], x: 330, y: 90 },
        { title: "Local saved state", lines: ["localStorage / JSON backup", "History and summary totals"], x: 615, y: 90 },
        { title: "Service worker", lines: ["Versioned shell + audio cache", "Offline byte-range responses"], x: 45, y: 295 },
        { title: "Browser capabilities", lines: ["Audio / notifications / badge", "Best-effort OS support"], x: 615, y: 295 },
      ],
      edges: [...horizontalEdges,
        { path: "M162 295 V190", label: "cached files", x: 225, y: 280 },
        { path: "M280 345 H615", label: "notification click / cached audio", x: 450, y: 330 },
      ],
      flows: ["The UI passes focus, pause and resume actions to the pure timer model.", "The model stores clock deadlines, recovers elapsed sessions on reopening and credits completed focus sessions without duplicating rewards.", "The app serialises state into localStorage and supports local JSON backup/restore; no cross-device sync exists.", "The service worker caches the app and bundled audio, serves audio byte ranges offline and waits for old windows to close before activating updates.", "Media Session and notification features depend on browser support; the service worker is not a continuously running timer or guaranteed closed-app alarm."],
    }],
    journey: ["Choose a focus rhythm, companion, task intention and sound.", "Start, pause or continue a focus session and progress into a short or long break.", "Reopen to recover the deadline-based state and inspect earned progress.", "Wait for offline readiness, then use cached files offline or export a local backup."],
    decisions: [
      { title: "Time as a deadline, not a tick count", body: "Saved clock deadlines let the model catch up when the browser suspends JavaScript. This supports recovery without pretending the app kept running while closed." },
      { title: "Separate assets from user state", body: "The service-worker cache holds static files and audio; localStorage holds timer/preferences/progress. Updating cached files should not erase saved sessions." },
      { title: "Detailed history has a lifetime", body: "Individual session details and earned bunnies expire after 24 hours while summary progress is retained. Cleanup also runs when reopened and before backup export." },
    ],
    limitations: ["Browser or OS suspension may delay audio and notifications; a fully closed app has no guaranteed offline alarm.", "Local data is not synced and is lost if site data is cleared without a backup.", "Offline use requires successful asset caching first; physical-device behaviour varies."],
    nextSteps: ["Proposed: record physical-phone recovery, offline and audio checks across browsers.", "Proposed: only consider native alarm capabilities if reliable closed-app alerts become essential."],
    sourceFiles: ["README.md", "timer.js", "app.js", "mobile.js", "sw.js", "tests.cjs"],
  },
};