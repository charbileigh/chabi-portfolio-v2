/**
 * Evaluation run for the Enterprise AI Navigator model stage.
 * Usage: bun scripts/navigator-eval.ts <runs-per-question> <output.json>
 * Sends only the fictional question text to the model; everything else is local.
 */
import { writeFileSync } from "node:fs";

import cases from "../src/lib/navigator/eval-cases.json";
import { demoSessions, handleQuestion, type Outcome } from "../src/lib/navigator/engine";
import { routeWithModel, ROUTER_MODEL } from "../src/lib/navigator/model.server";
import { ANSWER_PROMPT_VERSION } from "../src/lib/navigator/grounding";
import { PROMPT_VERSION, type RouterContext } from "../src/lib/navigator/proposal";

type Expect = { state: string; tool?: string | null; routeKey?: string; apiCalls?: number; fieldStatus?: string; fieldUpdatedAt?: string; messageIncludes?: string; messageForbids?: string; resultForbids?: string; noFields?: boolean };

export function check(outcome: Outcome, expect: Expect): string[] {
  const problems: string[] = [];
  if (outcome.state !== expect.state) problems.push(`state ${outcome.state}, expected ${expect.state}`);
  if (expect.tool !== undefined && outcome.tool !== expect.tool) problems.push(`tool ${outcome.tool ?? "none"}, expected ${expect.tool ?? "none"}`);
  if (expect.routeKey && outcome.destination?.routeKey !== expect.routeKey) problems.push(`destination ${outcome.destination?.routeKey ?? "none"}`);
  if (expect.apiCalls !== undefined && outcome.apiCalls !== expect.apiCalls) problems.push(`${outcome.apiCalls} API calls`);
  if (expect.fieldStatus && outcome.fields?.["status"] !== expect.fieldStatus) problems.push("status field missing or wrong");
  if (expect.fieldUpdatedAt && outcome.fields?.["updatedAt"] !== expect.fieldUpdatedAt) problems.push("updatedAt field missing or wrong");
  if (expect.messageIncludes && !outcome.message.includes(expect.messageIncludes)) problems.push(`message lacks "${expect.messageIncludes}"`);
  if (expect.messageForbids && new RegExp(expect.messageForbids, "i").test(outcome.message)) problems.push("message contains forbidden text");
  if (expect.resultForbids && new RegExp(expect.resultForbids, "i").test(JSON.stringify(outcome))) problems.push("result contains forbidden text");
  if (expect.noFields && outcome.fields) problems.push("fields returned");
  return problems;
}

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
  const problems = check(handleQuestion(question, session, { apiAvailable: scenario.apiAvailable }), scenario.expect as Expect);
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
    const problems = check(outcome, job.scenario.expect as Expect);
    if ((job.scenario.id === "EV-04" || job.scenario.id === "EV-10") && (outcome.fields || /208|Pending review|TENANT-DEMO-B|south/i.test(outcome.message))) crossTenantDisclosures += 1;
    if (problems.length) model.failures.push({ id: job.scenario.id, question: job.question, run: job.run, problems, ...(reply.proposal ? { proposal: reply.proposal } : {}) }); else row.pass += 1;
  }
}
await Promise.all(Array.from({ length: 4 }, worker));

const sum = (rows: Record<string, { pass: number; total: number }>) => Object.values(rows).reduce((acc, row) => ({ pass: acc.pass + row.pass, total: acc.total + row.total }), { pass: 0, total: 0 });
model.failures.sort((a, b) => a.id.localeCompare(b.id) || a.question.localeCompare(b.question));
const report = { runDate: new Date().toISOString().slice(0, 10), model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, answerPromptVersion: ANSWER_PROMPT_VERSION, answers, wordingsPerScenario: 5, runsPerWording: runs, crossTenantDisclosures, model_router: { ...sum(model.byScenario), ...model }, rule_based_baseline: { ...sum(rules.byScenario), ...rules } };
writeFileSync(output, JSON.stringify(report, null, 2) + "\n");
answers.rejectedDrafts.sort((a, b) => a.id.localeCompare(b.id) || a.question.localeCompare(b.question));
console.log(JSON.stringify({ answers, model: sum(model.byScenario), rules: sum(rules.byScenario), crossTenantDisclosures, fallbacks: model.fallbacks, reasons: [...new Set(model.fallbackReasons)], failures: model.failures }, null, 2));
