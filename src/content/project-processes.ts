export type ProjectProcess = {
  id: string;
  participant: string;
  lanes: [string, string];
  start: string;
  prepare: [string, string];
  execute: [string, string];
  decision: [string, string];
  review: [string, string];
  recover: [string, string];
  revise: [string, string];
  end: string;
  flows: string[];
  ai: { current?: string; opportunity: string; delivery: string; safeguards: string; evaluation: string };
};

/** Simplified BPMN process views, not executable BPMN models. AI extensions are proposals only. */
export const projectProcesses: Record<string, ProjectProcess> = {
  'Petal Trace': {
    id: 'trace-process', participant: 'Requirements review process', lanes: ['Reviewer', 'Petal Trace'],
    start: 'Review needed', prepare: ['Edit requirement', 'and test links'], execute: ['Save model; derive', 'coverage and risk'], decision: ['Storage', 'saved?'], review: ['Review risks;', 'record decision'], recover: ['Warn: edits', 'are temporary'], revise: ['Export backup;', 'retry saving'], end: 'Review complete',
    flows: ['Start: a reviewer needs to review requirements.', 'Reviewer edits requirements or test links; Petal Trace saves the model and recalculates coverage, release risk and recommended actions.', 'Exclusive gateway — storage saved? Yes: review the outstanding risks, record an approve-or-hold decision and export a snapshot, ending the review.', 'No: the app warns that edits are temporary; the reviewer exports a backup and retries saving. Return to saving, not to a claim of passed tests.'],
    ai: {
      opportunity: 'Proposed: an evidence-grounded assistant could suggest acceptance criteria, flag ambiguous requirements and recommend existing tests to link. It would help reviewers find gaps; release risk would stay with the fixed rules and approval with the reviewer.',
      delivery: 'Start with a read-only panel using the selected requirement and linked records as context. Return structured suggestions with record IDs and explanations; apply changes only after reviewer approval. Add shared storage and identity only if collaborative review becomes a requirement.',
      safeguards: 'Treat requirement text as untrusted input. Validate suggested record IDs, protect confidential project information and retain a review trail. Keep coverage and test outcomes deterministic; AI must not mark tests passed or invent evidence.',
      evaluation: 'Create a labelled set of ambiguous requirements and known trace links. Measure valid-link precision, missed gaps and unsupported claims; compare reviewer effort with the manual workflow before a limited pilot.',
    },
  },
  'Rose Query': {
    id: 'query-process', participant: 'Challenge answer review process', lanes: ['Learner', 'Rose Query / checker'],
    start: 'Challenge chosen', prepare: ['Inspect schema;', 'write and check'], execute: ['Check fresh sample', 'in read-only worker'], decision: ['Sample result', 'matches?'], review: ['Review match', 'and sample limits'], recover: ['Show mismatch', 'or check error'], revise: ['Read clue if offered;', 'revise and retry'], end: 'Answer reviewed',
    flows: ['Start: a learner selects a challenge, inspects the schema, writes SQL and chooses Check answer.', 'A separate read-only worker executes one SELECT or WITH query on a fresh sample and compares its result with the challenge reference. The editable database remains unchanged.', 'Exclusive gateway — sample result matches? Yes: review the match and sample-data limitations, ending this answer-review cycle.', 'No: a mismatch produces written feedback and an optional extra clue. A SQL error or eight-second checker timeout produces retry feedback instead; neither resets the editable database.', 'The learner can read an offered clue, revise SQL and check again. GitHub Pages uses written clues; the optional configured local service can generate a requested follow-up. Clues never determine the grade.'],
    ai: {
      current: 'Implemented in the source: Rose Tutor provides written clues on GitHub Pages. An optional local FastAPI/OpenAI service generates an extra clue only when requested after a mismatch. It receives catalogue context, not learner SQL or result rows; validated replies are labelled and failures use written clues. The browser checker—not the model—grades answers. This is an optional prototype, not a verified live AI deployment.',
      opportunity: 'Proposed improvement: evolve the existing optional clue prototype into a tested teaching assistant that helps learners reason about joins, filtering and aggregates without giving away the answer. Start by proving that a generated second clue adds value over the written one—not by adding autonomous SQL execution.',
      delivery: 'Version the current clue prompt and build a reviewed evaluation set from the twelve documented answer attempts. Pilot the existing challenge-ID and mismatch-only interface with explicit opt-in. Before offering hosted access, add an appropriate access boundary and provider spending controls; keep the static written-hint mode and deterministic checker available.',
      safeguards: 'Preserve the current minimised context, output validation, source labels and written fallback. The assistant must acknowledge it cannot see the exact SQL mistake. Never let generated text alter grades, reference answers or the editable database. Any future sharing of learner SQL requires a separate explicit choice and data-handling design.',
      evaluation: 'Compare AI and written second clues on the same reviewed mistakes. Score schema grounding, actionable teaching, answer leakage and unsupported diagnoses; log generated versus fallback replies separately. Add cross-seed checks for grading robustness, then measure latency, cost and learner revisions in an opt-in pilot. Set acceptance criteria before rollout; no improvement is claimed yet.',
    },
  },
  'Pink Loop e2e': {
    id: 'loop-process', participant: 'Storefront validation process', lanes: ['Test engineer', 'Playwright suite'],
    start: 'Check requested', prepare: ['Set BASE_URL;', 'choose auth opt-in'], execute: ['Run browser', 'and API checks'], decision: ['Assertions', 'passed?'], review: ['Review report', 'and scope'], recover: ['Capture failure', 'artifacts'], revise: ['Inspect failure;', 'fix app or test'], end: 'Run reviewed',
    flows: ['Start: a test engineer requests validation of an already-running storefront.', 'Engineer sets BASE_URL and chooses whether to enable the authorised external-auth scenario; Playwright runs browser and API checks.', 'Exclusive gateway — assertions passed? Yes: review the report and tested scope, ending this run review.', 'No: retain configured failure artifacts. The engineer investigates and fixes the app or test, then starts a new run. This is the authored workflow, not an observed passing run or an implemented CI pipeline.'],
    ai: {
      opportunity: 'Proposed: an AI triage assistant could summarise failed checks, group related symptoms and suggest investigation steps from reports and traces. This extends the test system; it does not claim an AI storefront has already been built.',
      delivery: 'First retain a dated baseline report and add the proposed CI workflow. Then provide redacted failure summaries to an assistant that cites the exact artifact and assertion behind each suggestion. Keep browser/API assertions as the source of pass or fail.',
      safeguards: 'Remove tokens, personal data and account details from artifacts before model access. Treat captured page content as untrusted. Require engineer review; never automatically weaken assertions, change production code or trigger checkout writes.',
      evaluation: 'Use known failures with engineer-labelled causes. Measure correct grouping, source citations, unsupported diagnoses and investigation time against manual triage. If an AI chat target is later introduced, separately test its factual grounding, invalid-input handling and regressions.',
    },
  },
  'Bunny Burrow': {
    id: 'burrow-process', participant: 'Focus-session recovery process', lanes: ['Person focusing', 'Bunny Burrow'],
    start: 'Focus intended', prepare: ['Choose rhythm;', 'start or reopen'], execute: ['Recover deadline;', 'update progress'], decision: ['Session', 'completed?'], review: ['Review progress;', 'choose next break'], recover: ['Show remaining', 'session time'], revise: ['Continue session;', 'reopen if needed'], end: 'Session reviewed',
    flows: ['Start: a person chooses a focus rhythm and starts or reopens a session.', 'The timer model uses saved deadlines to recover state and update progress.', 'Exclusive gateway — session completed? Yes: review earned progress and choose the next break, ending this session review.', 'No: show remaining time; the person continues and may reopen the app. Return to deadline recovery. Browser suspension can delay alerts; this is not a continuously running closed-app alarm.'],
    ai: {
      opportunity: 'Proposed: an optional planning companion could turn a task intention into a small, editable focus plan and suggest a rhythm. The existing timer should remain useful without AI or internet access.',
      delivery: 'Start with task breakdown on explicit request, using only the intention the person chooses to share. Return structured steps and duration suggestions for confirmation. Keep deadlines, rewards, history expiry and offline recovery in the existing deterministic model.',
      safeguards: 'Make remote sharing opt-in and minimise task/history data. Provide a clear non-AI fallback; never make mental-health diagnoses or productivity guarantees. Generated plans must not silently alter rewards, timer state or notification promises.',
      evaluation: 'Test plans for relevance, realistic scope and unsafe advice using a reviewed task set. In an opt-in pilot compare accepted/edited suggestions and reported helpfulness, model latency, cost and offline fallback. Do not equate session completion with wellbeing.',
    },
  },
};
