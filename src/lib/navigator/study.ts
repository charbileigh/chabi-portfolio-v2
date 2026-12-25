import { z } from "zod";

import { SERVICE_REGIONS, SERVICE_STATUSES, serviceCatalogue } from "./catalogue";

/**
 * Usability study: equivalent tasks done three ways (manual console, rule-based Navigator, AI Navigator).
 * Browser-safe and pure. Everything here is measurement plumbing; no result is produced without a participant.
 */
export const APPROACHES = ["manual", "rules", "ai"] as const;
export type Approach = (typeof APPROACHES)[number];
export const approachLabels: Record<Approach, string> = { manual: "Manual console", rules: "Rule-based Navigator", ai: "AI Navigator" };

/** The screens of the manual console. The assistant can point to the approved ones. */
export const CONSOLE_SCREENS = [
  { key: "dashboard", label: "Dashboard", group: "Home" },
  { key: "service_overview", label: "Service overview", group: "Operations" },
  { key: "support_cases", label: "Support cases", group: "Operations" },
  { key: "reports", label: "Reports", group: "Insights" },
  { key: "help_centre", label: "Help centre", group: "Resources" },
  { key: "account", label: "Account settings", group: "Account" },
] as const;
export type ScreenKey = (typeof CONSOLE_SCREENS)[number]["key"];

export const STUDY_TENANT = "TENANT-DEMO-A";
export const STUDY_SESSION = "a-operator";
export type TaskSet = "A" | "B" | "C";
export type StudyTask = { id: string; set: TaskSet; kind: "status" | "region" | "screen"; prompt: string; question: string; options: readonly string[]; answer: string; serviceId?: string; screen?: ScreenKey };

const record = (serviceId: string) => {
  const found = serviceCatalogue.find(item => item.serviceId === serviceId && item.tenant === STUDY_TENANT);
  if (!found) throw new Error(`Study task refers to an unknown service: ${serviceId}`);
  return found;
};
const status = (id: string, set: TaskSet, serviceId: string, prompt: string): StudyTask => ({ id, set, kind: "status", prompt, question: `What is the status of ${serviceId}?`, options: SERVICE_STATUSES, answer: record(serviceId).status, serviceId });
const region = (id: string, set: TaskSet, serviceId: string, prompt: string): StudyTask => ({ id, set, kind: "region", prompt, question: `Which region is ${serviceId} in?`, options: SERVICE_REGIONS, answer: record(serviceId).region, serviceId });
const screen = (id: string, set: TaskSet, key: ScreenKey, prompt: string): StudyTask => ({ id, set, kind: "screen", prompt, question: "Which screen is it?", options: CONSOLE_SCREENS.map(item => item.label), answer: CONSOLE_SCREENS.find(item => item.key === key)?.label ?? "", screen: key });

/** Three sets of the same shape: two status lookups, one region lookup and one screen to find. Answers come from the shared fictional records. */
export const studyTasks: readonly StudyTask[] = [
  status("A1", "A", "SVC-DEMO-312", "A customer phones about service SVC-DEMO-312 and asks whether it is working."),
  region("A2", "A", "SVC-DEMO-302", "An engineer needs to know where service SVC-DEMO-302 is located."),
  status("A3", "A", "SVC-DEMO-131", "Your manager asks how service SVC-DEMO-131 is doing today."),
  screen("A4", "A", "service_overview", "You want to see all of your organisation’s services in one list."),
  status("B1", "B", "SVC-DEMO-305", "A customer emails about service SVC-DEMO-305 and asks whether it is working."),
  region("B2", "B", "SVC-DEMO-318", "A field team needs to know where service SVC-DEMO-318 is located."),
  status("B3", "B", "SVC-DEMO-304", "A colleague asks how service SVC-DEMO-304 is doing today."),
  screen("B4", "B", "help_centre", "A new colleague wants to read the user guides."),
  status("C1", "C", "SVC-DEMO-321", "A customer asks in a chat whether service SVC-DEMO-321 is working."),
  region("C2", "C", "SVC-DEMO-310", "A planner needs to know where service SVC-DEMO-310 is located."),
  status("C3", "C", "SVC-DEMO-313", "Your team lead asks how service SVC-DEMO-313 is doing today."),
  screen("C4", "C", "service_overview", "You want to check service status across your whole organisation."),
];
export const taskById = (id: string) => studyTasks.find(task => task.id === id);
export const isCorrect = (taskId: string, answer: string | null) => answer !== null && taskById(taskId)?.answer === answer;

const ORDERS: readonly (readonly Approach[])[] = [["manual", "rules", "ai"], ["rules", "ai", "manual"], ["ai", "manual", "rules"], ["manual", "ai", "rules"], ["rules", "manual", "ai"], ["ai", "rules", "manual"]];
const SETS: readonly TaskSet[] = ["A", "B", "C"];
export type StudyBlock = { approach: Approach; set: TaskSet; tasks: readonly StudyTask[] };
/** Counterbalanced plan: the order of approaches and the task set each one gets both rotate with the participant number. */
export function planFor(index: number): StudyBlock[] {
  const order = ORDERS[((index % ORDERS.length) + ORDERS.length) % ORDERS.length] ?? ["manual", "rules", "ai"];
  return order.map((approach, block) => {
    const set = SETS[(block + 2 * index) % SETS.length] ?? "A";
    return { approach, set, tasks: studyTasks.filter(task => task.set === set) };
  });
}
/** Screens or records a participant has to open in the manual console for a task; anything else opened counts as a correction. */
export const expectedOpens = (task: StudyTask): readonly string[] => task.kind === "screen" ? [task.screen ?? ""] : ["service_overview", task.serviceId ?? ""];

export type TaskRow = { participant: string; approach: Approach; taskId: string; success: boolean; gaveUp: boolean; elapsedMs: number; clicks: number; queries: number; corrections: number; modelCalls: number };
export type FeedbackRow = { participant: string; approach: Approach; rating: number; comment: string | null };
export type StudyReport = { generatedAt: string | null; participants: { id: string; familiar: boolean | null }[]; rows: TaskRow[]; feedback: FeedbackRow[]; creditsPerModelCall: number | null; costSource: string | null };

/** Tasks every participant is given: one set of four for each of the three approaches. */
export const TASKS_PER_SESSION = APPROACHES.length * 4;
/** Only finished sessions are reported: a participant who stopped part-way has not used all three approaches, so their tasks would tilt the comparison. */
export function completeSessions(report: Pick<StudyReport, "participants" | "rows" | "feedback">) {
  const finished = new Set(report.participants.filter(person => new Set(report.rows.filter(row => row.participant === person.id).map(row => row.taskId)).size >= TASKS_PER_SESSION).map(person => person.id));
  return { participants: report.participants.filter(person => finished.has(person.id)), rows: report.rows.filter(row => finished.has(row.participant)), feedback: report.feedback.filter(item => finished.has(item.participant)), incomplete: report.participants.length - finished.size };
}
/** Right first time: the correct answer was handed in without a repeat question to an assistant, or a wrong screen or record opened in the console. */
export const isFirstAttempt = (row: TaskRow) => row.success && row.corrections === 0;

export type ApproachSummary = {
  tasks: number; successes: number;
  /** Tasks answered correctly at the first attempt, and their share of all tasks. Always at or below the success figures. */
  firstAttempts: number; firstAttemptRate: number | null;
  /** Shares are 0–1, or null when no task was attempted. */
  successRate: number | null; errorRate: number | null;
  /** Seconds per correctly completed task. */
  meanSeconds: number | null; medianSeconds: number | null;
  clicks: number | null; queries: number | null; corrections: number | null;
  modelCalls: number; rating: number | null; ratings: number;
};
const mean = (values: number[]) => values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] ?? null : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
};

export function summarise(rows: readonly TaskRow[], feedback: readonly FeedbackRow[], approach: Approach): ApproachSummary {
  const mine = rows.filter(row => row.approach === approach);
  const correct = mine.filter(row => row.success);
  const seconds = correct.map(row => row.elapsedMs / 1000);
  const ratings = feedback.filter(item => item.approach === approach).map(item => item.rating);
  return {
    tasks: mine.length, successes: correct.length,
    successRate: mine.length ? correct.length / mine.length : null,
    firstAttempts: mine.filter(isFirstAttempt).length, firstAttemptRate: mine.length ? mine.filter(isFirstAttempt).length / mine.length : null,
    /** An error is a wrong answer handed in. Giving up is a failed task, not an error. */
    errorRate: mine.length ? mine.filter(row => !row.success && !row.gaveUp).length / mine.length : null,
    meanSeconds: mean(seconds), medianSeconds: median(seconds),
    clicks: mean(mine.map(row => row.clicks)), queries: mean(mine.map(row => row.queries)), corrections: mean(mine.map(row => row.corrections)),
    modelCalls: mine.reduce((sum, row) => sum + row.modelCalls, 0), rating: mean(ratings), ratings: ratings.length,
  };
}

/** Percentage by which a task is faster than the manual baseline. Negative means slower. */
export const timeReductionPercent = (manualSeconds: number | null, otherSeconds: number | null) =>
  manualSeconds === null || otherSeconds === null || manualSeconds <= 0 ? null : ((manualSeconds - otherSeconds) / manualSeconds) * 100;
/** Change in the share of tasks with a wrong answer, in percentage points. Positive means fewer errors than manual. */
export const errorReductionPoints = (manualRate: number | null, otherRate: number | null) =>
  manualRate === null || otherRate === null ? null : (manualRate - otherRate) * 100;
/** A projection, never a measurement: measured seconds saved per task multiplied by assumed workload. */
export const hoursSavedPerMonth = (secondsSavedPerTask: number, tasksPerPersonPerDay: number, people: number, workingDays = 21) =>
  (secondsSavedPerTask * tasksPerPersonPerDay * people * workingDays) / 3600;
/** AI cost per correctly completed task. Unknown until a cost per AI request is taken from billing records. */
export const costPerSuccess = (modelCalls: number, creditsPerModelCall: number | null, successes: number) =>
  creditsPerModelCall === null || successes === 0 ? null : (modelCalls * creditsPerModelCall) / successes;

/** Fewer than this many participants who finished every task is reported as preliminary. */
export const MIN_PARTICIPANTS = 3;
/** Decision rule written down before any session: what the AI must add over the rules to justify its cost and complexity. */
export const DECISION_RULE = { successPoints: 10, timePercent: 20 } as const;
export type Verdict = "not-enough-data" | "ai-adds-value" | "rules-sufficient";
export function aiVerdict(rules: ApproachSummary, ai: ApproachSummary, participants: number): Verdict {
  if (participants < MIN_PARTICIPANTS || rules.successRate === null || ai.successRate === null) return "not-enough-data";
  const successGain = (ai.successRate - rules.successRate) * 100;
  const timeGain = timeReductionPercent(rules.meanSeconds, ai.meanSeconds);
  return successGain >= DECISION_RULE.successPoints || (timeGain !== null && timeGain >= DECISION_RULE.timePercent && successGain >= 0) ? "ai-adds-value" : "rules-sufficient";
}

const count = (max: number) => z.number().int().min(0).max(max);
const code = z.string().regex(/^[a-f0-9]{12,40}$/);
export const studyRequestSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), code, familiar: z.boolean() }),
  z.object({ action: z.literal("task"), code, approach: z.enum(APPROACHES), taskId: z.string().max(10), answer: z.string().max(60).nullable(), elapsedMs: count(1800000), clicks: count(1000), queries: count(200), corrections: count(200), modelCalls: count(400) }),
  z.object({ action: z.literal("feedback"), code, approach: z.enum(APPROACHES), rating: z.number().int().min(1).max(5), comment: z.string().trim().max(300).optional() }),
]);
export type StudyRequest = z.infer<typeof studyRequestSchema>;
