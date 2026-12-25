import { describe, expect, it } from "vitest";

import { demoSessions, getServiceSummary } from "./engine";
import { aiVerdict, APPROACHES, completeSessions, costPerSuccess, errorReductionPoints, hoursSavedPerMonth, isCorrect, planFor, studyTasks, summarise, TASKS_PER_SESSION, timeReductionPercent, type FeedbackRow, type TaskRow } from "./study";

const row = (approach: TaskRow["approach"], success: boolean, seconds: number, extra: Partial<TaskRow> = {}): TaskRow =>
  ({ participant: "P1", approach, taskId: "A1", success, gaveUp: false, elapsedMs: seconds * 1000, clicks: 4, queries: 1, corrections: 0, modelCalls: 0, ...extra });

describe("usability study plan", () => {
  it("gives every approach every task set and every position across three participants", () => {
    for (const approach of APPROACHES) {
      const blocks = [0, 1, 2].map(index => planFor(index));
      expect(new Set(blocks.map(plan => plan.find(block => block.approach === approach)?.set))).toEqual(new Set(["A", "B", "C"]));
      expect(new Set(blocks.map(plan => plan.findIndex(block => block.approach === approach)))).toEqual(new Set([0, 1, 2]));
    }
  });
  it("uses equivalent task sets whose answers match what the assistant returns", () => {
    const operator = demoSessions[0]!;
    for (const set of ["A", "B", "C"]) expect(studyTasks.filter(task => task.set === set).map(task => task.kind).sort()).toEqual(["region", "screen", "status", "status"]);
    for (const task of studyTasks.filter(item => item.serviceId)) {
      const fields = getServiceSummary(task.serviceId!, operator).fields!;
      expect(isCorrect(task.id, fields[task.kind]!)).toBe(true);
    }
    expect(isCorrect("A1", null)).toBe(false);
  });
});

describe("usability study measures", () => {
  const rows = [row("manual", true, 40), row("manual", true, 60), row("manual", false, 90), row("manual", false, 30, { gaveUp: true }), row("ai", true, 20, { modelCalls: 2 }), row("ai", true, 30, { modelCalls: 2, queries: 2, corrections: 1 })];
  const feedback: FeedbackRow[] = [{ participant: "P1", approach: "manual", rating: 3, comment: null }, { participant: "P2", approach: "manual", rating: 4, comment: null }];
  it("times only correctly completed tasks and separates errors from giving up", () => {
    const manual = summarise(rows, feedback, "manual");
    expect(manual).toMatchObject({ tasks: 4, successes: 2, successRate: 0.5, errorRate: 0.25, meanSeconds: 50, medianSeconds: 50, rating: 3.5, ratings: 2 });
    expect(summarise(rows, feedback, "ai")).toMatchObject({ meanSeconds: 25, queries: 1.5, corrections: 0.5, modelCalls: 4, rating: null });
    expect(summarise(rows, feedback, "rules")).toMatchObject({ tasks: 0, successRate: null, meanSeconds: null });
  });
  it("calculates time reduction, error reduction, projected hours and cost per correct task", () => {
    expect(timeReductionPercent(50, 25)).toBe(50);
    expect(timeReductionPercent(50, 60)).toBe(-20);
    expect(timeReductionPercent(null, 25)).toBeNull();
    expect(errorReductionPoints(0.25, 0)).toBe(25);
    // 25 seconds saved × 20 lookups a day × 10 people × 21 days = 105,000 seconds.
    expect(hoursSavedPerMonth(25, 20, 10)).toBeCloseTo(29.17, 2);
    expect(costPerSuccess(4, 0.5, 2)).toBe(1);
    expect(costPerSuccess(4, null, 2)).toBeNull();
    expect(costPerSuccess(4, 0.5, 0)).toBeNull();
  });
  it("only judges the AI against the rules once three participants have taken part", () => {
    const rules = summarise([row("rules", true, 30), row("rules", false, 30)], [], "rules");
    const ai = summarise([row("ai", true, 30), row("ai", true, 30)], [], "ai");
    expect(aiVerdict(rules, ai, 2)).toBe("not-enough-data");
    expect(aiVerdict(rules, ai, 3)).toBe("ai-adds-value");
    expect(aiVerdict(ai, ai, 3)).toBe("rules-sufficient");
  });
  it("separates tasks completed from tasks right first time", () => {
    // Four tasks all completed, one only after a repeat question: 100% completed, 75% right first time.
    const ai = summarise([row("ai", true, 20), row("ai", true, 20), row("ai", true, 20), row("ai", true, 45, { queries: 2, corrections: 1 })], [], "ai");
    expect(ai).toMatchObject({ successes: 4, successRate: 1, firstAttempts: 3, firstAttemptRate: 0.75 });
    // A wrong answer handed in after one question is neither completed nor right first time.
    expect(summarise([row("rules", false, 20)], [], "rules")).toMatchObject({ successRate: 0, firstAttemptRate: 0 });
  });
  it("counts only participants who finished all twelve tasks", () => {
    const session = (participant: string, tasks: number) => planFor(0).flatMap(block => block.tasks.map(task => row(block.approach, true, 20, { participant, taskId: task.id }))).slice(0, tasks);
    const people = ["P1", "P2", "P3"].map(id => ({ id, familiar: false }));
    const feedback: FeedbackRow[] = [{ participant: "P3", approach: "manual", rating: 5, comment: null }];
    const study = completeSessions({ participants: people, rows: [...session("P1", TASKS_PER_SESSION), ...session("P2", TASKS_PER_SESSION), ...session("P3", 11)], feedback });
    expect(TASKS_PER_SESSION).toBe(12);
    expect(study.participants.map(person => person.id)).toEqual(["P1", "P2"]);
    expect(study.incomplete).toBe(1);
    expect(study.rows).toHaveLength(24);
    expect(study.feedback).toEqual([]);
    // Two finished sessions are below the minimum of three, so there is no recommendation yet.
    expect(aiVerdict(summarise(study.rows, [], "rules"), summarise(study.rows, [], "ai"), study.participants.length)).toBe("not-enough-data");
  });
});
