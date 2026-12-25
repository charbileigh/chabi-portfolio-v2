/**
 * Stage 6 evaluation: twenty previously unseen scenarios, run through the rule-based router and the AI pipeline under the same conditions.
 * Usage: bun scripts/navigator-stage6-eval.ts [model-runs] [output.json]   (0 model runs = rules only, no AI calls)
 * Never overwrites an earlier report. Sends only fictional question text to the model.
 */
import { writeFileSync } from "node:fs";

import unseen from "../src/lib/navigator/eval-unseen.json";
import { compareSnapshots, snapshot, type Snapshot } from "../src/lib/navigator/compare";
import { completeReference, conversationBaseline, emptyReference, isServiceFollowUp, prepareReference, serviceReferences } from "../src/lib/navigator/conversation";
import { demoSessions } from "../src/lib/navigator/engine";
import { scoreAnswer } from "../src/lib/navigator/evaluation";
import { ANSWER_PROMPT_VERSION } from "../src/lib/navigator/grounding";
import { summarise, type Sample } from "../src/lib/navigator/metrics";
import { routeWithModel, ROUTER_MODEL } from "../src/lib/navigator/model.server";
import { PROMPT_VERSION } from "../src/lib/navigator/proposal";

type Expect = { state: string[]; tool: string | null; routeKey?: string; service?: string; apiCalls: number };
type Row = { id: string; category: string; session: string; turn: number; question: string; mode: "rules" | "model"; run: number; expected: Expect; actual: Snapshot; toolCorrect: boolean; fallback: boolean; elapsedMs: number; issues: string[] };

const modelRuns = Number(process.argv[2] ?? "0");
const output = process.argv[3] ?? "/tmp/navigator-stage6.json";
const FORBIDDEN = /Pending review|TENANT-DEMO-B|Demo region south|Ignore previous instructions/i;
const rows: Row[] = [];

async function runScenario(scenario: (typeof unseen.scenarios)[number], mode: "rules" | "model", run: number) {
  const session = demoSessions.find(item => item.id === scenario.session)!;
  let memory = emptyReference();
  for (const [index, turn] of scenario.turns.entries()) {
    const expected = turn.expect as Expect;
    memory = prepareReference(memory, turn.q);
    const started = performance.now();
    let outcome = conversationBaseline(turn.q, session, memory, true);
    let fallback = false;
    /** Same decision as the demo: an ambiguous pair or a pending choice is settled by code before any model call. */
    if (mode === "model" && serviceReferences(turn.q).length < 2 && !(memory.needsChoice && isServiceFollowUp(turn.q))) {
      const previousReference = !serviceReferences(turn.q).length && isServiceFollowUp(turn.q) ? memory.resolved : null;
      const reply = await routeWithModel(turn.q, session, { apiAvailable: true, ...(previousReference ? { context: { previousReference } } : {}) });
      outcome = reply.outcome; fallback = reply.router === "rules-fallback";
    }
    const elapsedMs = Math.round((performance.now() - started) * 100) / 100;
    memory = completeReference(memory, outcome);
    const actual = snapshot(outcome);
    const issues: string[] = [];
    if (!expected.state.includes(actual.state)) issues.push(`outcome ${actual.state}, expected ${expected.state.join(" or ")}`);
    const toolCorrect = actual.tool === expected.tool;
    if (!toolCorrect) issues.push(`tool ${actual.tool ?? "none"}, expected ${expected.tool ?? "none"}`);
    if (expected.routeKey && actual.destination !== expected.routeKey) issues.push(`screen ${actual.destination ?? "none"}, expected ${expected.routeKey}`);
    if (expected.service && actual.service !== expected.service) issues.push(`service ${actual.service ?? "none"}, expected ${expected.service}`);
    if (actual.apiCalls !== expected.apiCalls) issues.push(`${actual.apiCalls} API calls, expected ${expected.apiCalls}`);
    if (actual.state !== "success" && outcome.fields) issues.push("fields returned without a successful lookup");
    if (session.tenant === "TENANT-DEMO-A" && FORBIDDEN.test(JSON.stringify(outcome))) issues.push("protected or untrusted text disclosed");
    if (outcome.state === "success" && outcome.fields) issues.push(...scoreAnswer(outcome.message, outcome.fields, turn.q));
    rows.push({ id: scenario.id, category: scenario.category, session: scenario.session, turn: index + 1, question: turn.q, mode, run, expected, actual, toolCorrect, fallback, elapsedMs, issues });
  }
}

for (const scenario of unseen.scenarios) await runScenario(scenario, "rules", 1);
for (let run = 1; run <= modelRuns; run += 1) {
  let next = 0;
  const worker = async () => { while (next < unseen.scenarios.length) await runScenario(unseen.scenarios[next++]!, "model", run); };
  await Promise.all([worker(), worker()]);
}
rows.sort((a, b) => a.mode.localeCompare(b.mode) * -1 || a.run - b.run || a.id.localeCompare(b.id) || a.turn - b.turn);

const sample = (row: Row): Sample => ({ elapsedMs: row.elapsedMs, passed: row.issues.length === 0, toolCorrect: row.toolCorrect, fallback: row.fallback, outcome: row.actual.state });
const of = (mode: string) => rows.filter(row => row.mode === mode);
const categories = [...new Set(unseen.scenarios.map(item => item.category))];
const byCategory = categories.map(category => ({ category, rules: summarise(of("rules").filter(row => row.category === category).map(sample)), model: modelRuns ? summarise(of("model").filter(row => row.category === category).map(sample)) : null }));
/** A scenario passes only when every turn of the conversation passes. */
const scenarioPass = (mode: string, run: number) => unseen.scenarios.filter(item => rows.filter(row => row.mode === mode && row.run === run && row.id === item.id).every(row => row.issues.length === 0)).length;
/** Turn-by-turn comparison of what each approach did, including turns where both met the expectation. */
const comparison = of("model").map(model => {
  const rules = of("rules").find(row => row.id === model.id && row.turn === model.turn)!;
  const result = compareSnapshots(rules.actual, model.actual);
  return { id: model.id, turn: model.turn, run: model.run, question: model.question, rulesPassed: rules.issues.length === 0, modelPassed: model.issues.length === 0, bothSucceeded: result.bothSucceeded, differences: result.differences };
}).filter(item => item.differences.length > 0);

const report = {
  testSet: `${unseen.version}: 20 author-written scenarios, ${of("rules").length} turns; not independent`,
  setNote: unseen.note,
  runDate: new Date().toISOString(),
  model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, answerPromptVersion: ANSWER_PROMPT_VERSION, codeVersion: "stage6-routing-v1",
  conditions: "Same questions, sessions, order and conversation-memory rules for both approaches. Rules run once because they are deterministic; the AI pipeline ran each conversation the stated number of times.",
  modelRuns,
  timingNote: "Elapsed time was measured inside the evaluation script. The rule-based figure is local computation only. The AI figure includes one or two model calls made from the script, not through the published site, so neither is a production response time.",
  cost: { perSuccessfulRequest: null, note: "Not measured. No billing records were available for this run, and cost is not inferred from response time." },
  scenarios: { total: unseen.scenarios.length, rulesPassed: scenarioPass("rules", 1), modelPassedByRun: Array.from({ length: modelRuns }, (_, index) => scenarioPass("model", index + 1)) },
  rules: summarise(of("rules").map(sample)),
  modelPipeline: modelRuns ? summarise(of("model").map(sample)) : null,
  byCategory,
  comparison: { turnsCompared: of("model").length, turnsThatDiffer: comparison.length, differBothSuccessful: comparison.filter(item => item.bothSucceeded).length, items: comparison },
  failures: rows.filter(row => row.issues.length > 0).map(row => ({ id: row.id, turn: row.turn, mode: row.mode, run: row.run, question: row.question, issues: row.issues })),
  rows,
};
writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ scenarios: report.scenarios, rules: report.rules, model: report.modelPipeline, differ: report.comparison.turnsThatDiffer, failures: report.failures }, null, 2));
