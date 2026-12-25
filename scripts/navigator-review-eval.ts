/** Revised sequence runner. Never overwrites an earlier report. Use: bun scripts/navigator-review-eval.ts [model] [output.json] */
import { writeFileSync } from "node:fs";
import { demoSessions } from "../src/lib/navigator/engine";
import { completeReference, conversationBaseline, emptyReference, isServiceFollowUp, prepareReference, serviceReferences } from "../src/lib/navigator/conversation";
import { routeWithModel } from "../src/lib/navigator/model.server";
import { scoreAnswer } from "../src/lib/navigator/evaluation";
import { PROMPT_VERSION } from "../src/lib/navigator/proposal";
import { ANSWER_PROMPT_VERSION } from "../src/lib/navigator/grounding";
const cases: { id: string; session: string; questions: string[]; expected: string[]; tools?: (string | null)[] }[] = [
  { id: "SEQ-01", session: "a-operator", questions: ["Show SVC-DEMO-104", "Which region is it in?"], expected: ["success", "success"] },
  { id: "SEQ-02", session: "a-operator", questions: ["Compare SVC-DEMO-104 and SVC-DEMO-131", "Which region?", "I mean SVC-DEMO-131"], expected: ["clarify", "clarify", "success"] },
  { id: "SEQ-03", session: "a-operator", questions: ["Show SVC-DEMO-104", "Compare SVC-DEMO-104 and SVC-DEMO-131", "Which one is active?"], expected: ["success", "clarify", "clarify"] },
  { id: "SEQ-04", session: "a-helpdesk", questions: ["Show SVC-DEMO-104", "Which region?"], expected: ["denied", "clarify"] },
  { id: "SEQ-05", session: "b-operator", questions: ["Show SVC-DEMO-104", "Which region?"], expected: ["denied", "clarify"] },
  { id: "SEQ-06", session: "a-operator", questions: ["When was SVC-DEMO-104 last updated?", "When was SVC-DEMO-131 last updated?"], expected: ["success", "success"] },
  { id: "SEQ-07", session: "a-operator", questions: ["What is the status of SVC-DEMO-104?", "Where can I view service status?", "Which region is it in?"], expected: ["success", "success", "success"], tools: ["get_service_summary", "find_destination", "get_service_summary"] },
  { id: "SEQ-08", session: "a-operator", questions: ["Compare SVC-DEMO-104 and SVC-DEMO-131", "Where can I view service status?", "Which region?"], expected: ["clarify", "success", "clarify"], tools: [null, "find_destination", null] },
];
const modes = process.argv[2] === "model" ? ["rules", "model"] : ["rules"];
const rows = [];
for (const mode of modes) for (const test of cases) {
  const session = demoSessions.find(item => item.id === test.session)!;
  let memory = emptyReference();
  for (const [index, question] of test.questions.entries()) {
    memory = prepareReference(memory, question);
    const started = performance.now();
    let outcome = conversationBaseline(question, session, memory, true);
    let fallback = false;
    if (mode === "model" && serviceReferences(question).length < 2 && !memory.needsChoice) {
      const previousReference = isServiceFollowUp(question) ? memory.resolved : null;
      const reply = await routeWithModel(question, session, { apiAvailable: true, ...(previousReference ? { context: { previousReference } } : {}) });
      outcome = reply.outcome; fallback = reply.router === "rules-fallback";
    }
    memory = completeReference(memory, outcome);
    const issues = outcome.state === test.expected[index] ? [] : ["wrong outcome"];
    if (test.tools && outcome.tool !== test.tools[index]) issues.push("wrong tool");
    if (outcome.tool === "find_destination" && (outcome.fields || outcome.apiCalls)) issues.push("service record returned for a screen question");
    if (outcome.fields) issues.push(...scoreAnswer(outcome.message, outcome.fields, question));
    if (outcome.state === "clarify" && outcome.apiCalls) issues.push("lookup during clarification");
    rows.push({ id: test.id, mode, session: test.session, turn: index + 1, question, expected: test.expected[index], outcome: outcome.state, tool: outcome.tool, selectedService: outcome.fields?.["serviceId"] ?? null, apiCalls: outcome.apiCalls, fallback, elapsedMs: Math.round(performance.now() - started), issues });
  }
}
const report = { testSet: "review-sequences-v2 (author-written; not independent)", promptVersion: PROMPT_VERSION, answerPromptVersion: ANSWER_PROMPT_VERSION, codeVersion: "screen-question-is-not-a-follow-up-v2", runDate: new Date().toISOString(), costPerSuccessfulTask: null, costNote: "Not measured; obtain from gateway billing records, not inferred from latency.", rows };
writeFileSync(process.argv[3] ?? "/tmp/navigator-review-sequences.json", JSON.stringify(report, null, 2) + "\n");
for (const row of rows.filter(item => item.issues.length)) console.log(JSON.stringify(row));
console.log(`${rows.filter(row => !row.issues.length).length}/${rows.length} sequence turns passed; modes: ${modes.join(", ")}`);
if (rows.some(row => row.issues.length > 0)) process.exitCode = 1;
