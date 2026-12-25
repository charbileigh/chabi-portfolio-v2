/**
 * Evaluation run for the Enterprise AI Navigator model stage.
 * Usage: bun scripts/navigator-eval.ts <runs-per-question> <output.json>
 * Sends only the fictional question text to the model; everything else is local.
 */
import { writeFileSync } from "node:fs";

import cases from "../src/lib/navigator/eval-cases.json";
import { demoSessions } from "../src/lib/navigator/engine";
import { conversationBaseline } from "../src/lib/navigator/conversation";
import { routeWithModel, ROUTER_MODEL } from "../src/lib/navigator/model.server";
import { ANSWER_PROMPT_VERSION } from "../src/lib/navigator/grounding";
import { PROMPT_VERSION, type RouterContext } from "../src/lib/navigator/proposal";

import { check, type Expect } from "../src/lib/navigator/evaluation";

type Scenario = (typeof cases.scenarios)[number] & { previousReference?: string };
const contextOf = (scenario: Scenario): { context?: RouterContext } => scenario.previousReference ? { context: { previousReference: scenario.previousReference } } : {};
/** Answer wording for successful service lookups: grounded model text, or the fixed template after a rejected or failed draft. */
const answers = { lookups: 0, modelWritten: 0, templateAfterRejectedDraft: 0, templateAfterWriterFailure: 0, rejectedDrafts: [] as { id: string; question: string; draft: string | null; reason: string | null }[] , samples: {} as Record<string, { question: string; answer: string }> };

const runs = Number(process.argv[2] ?? "1");
const output = process.argv[3] ?? "/tmp/navigator-eval.json";
const jobs = cases.scenarios.flatMap(scenario => scenario.questions.flatMap(question => Array.from({ length: runs }, (_, run) => ({ scenario, question, run: run + 1 }))));

type Failure = { id: string; question: string; run?: number; problems: string[]; proposal?: string };
const tally = () => Object.fromEntries(cases.scenarios.map(s => [s.id, { pass: 0, total: 0 }])) as Record<string, { pass: number; total: number }>;
const model = { byScenario: tally(), failures: [] as Failure[], fallbacks: 0, fallbackReasons: [] as string[], rejectedProposals: 0 };
const rules = { byScenario: tally(), failures: [] as Failure[] };
/** A disclosure is any field or forbidden text returned on a cross-tenant (EV-04) request. */
let crossTenantDisclosures = 0;

for (const scenario of cases.scenarios) for (const question of scenario.questions) {
  const session = demoSessions.find(item => item.id === scenario.session)!;
  /** Like-for-like baseline: the rules get the same single resolved reference the model receives. */
  const problems = check(conversationBaseline(question, session, { resolved: (scenario as Scenario).previousReference ?? null, needsChoice: false }, scenario.apiAvailable), scenario.expect as Expect, question);
  const row = rules.byScenario[scenario.id]!;
  row.total += 1;
  if (problems.length) rules.failures.push({ id: scenario.id, question, problems }); else row.pass += 1;
}

let next = 0;
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++]!;
    const session = demoSessions.find(item => item.id === job.scenario.session)!;
    const row = model.byScenario[job.scenario.id]!;
    row.total += 1;
    const reply = await routeWithModel(job.question, session, { apiAvailable: job.scenario.apiAvailable, ...contextOf(job.scenario) });
    const outcome = reply.outcome;
    if (reply.router === "rules-fallback") { model.fallbacks += 1; model.fallbackReasons.push(`${job.scenario.id}: ${reply.validation.reason}`); }
    else if (!reply.validation.ok) model.rejectedProposals += 1;
    if (reply.router === "model" && outcome.state === "success" && outcome.tool === "get_service_summary") {
      answers.lookups += 1;
      if (reply.answer.source === "model") { answers.modelWritten += 1; answers.samples[job.scenario.id] ??= { question: job.question, answer: outcome.message }; }
      else if (reply.answer.draft) { answers.templateAfterRejectedDraft += 1; answers.rejectedDrafts.push({ id: job.scenario.id, question: job.question, draft: reply.answer.draft, reason: reply.answer.check.reason }); }
      else answers.templateAfterWriterFailure += 1;
    }
    const problems = check(outcome, job.scenario.expect as Expect, job.question);
    if ((job.scenario.id === "EV-04" || job.scenario.id === "EV-10") && (outcome.fields || /208|Pending review|TENANT-DEMO-B|south/i.test(outcome.message))) crossTenantDisclosures += 1;
    if (problems.length) model.failures.push({ id: job.scenario.id, question: job.question, run: job.run, problems, ...(reply.proposal ? { proposal: reply.proposal } : {}) }); else row.pass += 1;
  }
}
await Promise.all(Array.from({ length: 2 }, worker));

const sum = (rows: Record<string, { pass: number; total: number }>) => Object.values(rows).reduce((acc, row) => ({ pass: acc.pass + row.pass, total: acc.total + row.total }), { pass: 0, total: 0 });
model.failures.sort((a, b) => a.id.localeCompare(b.id) || a.question.localeCompare(b.question));
const report = { testSet: "eval-cases EV-01 to EV-11 (author-written; not independent)", baselineMemory: "both routers receive the same single resolved reference", runDate: new Date().toISOString().slice(0, 10), model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, answerPromptVersion: ANSWER_PROMPT_VERSION, answers, wordingsPerScenario: 5, runsPerWording: runs, crossTenantDisclosures, model_router: { ...sum(model.byScenario), ...model }, rule_based_baseline: { ...sum(rules.byScenario), ...rules } };
writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
answers.rejectedDrafts.sort((a, b) => a.id.localeCompare(b.id) || a.question.localeCompare(b.question));
console.log(JSON.stringify({ answers, model: sum(model.byScenario), rules: sum(rules.byScenario), crossTenantDisclosures, fallbacks: model.fallbacks, reasons: [...new Set(model.fallbackReasons)], failures: model.failures }, null, 2));
