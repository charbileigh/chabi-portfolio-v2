import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({ Link: ({ children }: { children: React.ReactNode }) => <a href="#x">{children}</a> }));
import { NavigatorBusinessImpact } from "./NavigatorBusinessImpact";
import { planFor, type StudyReport, type TaskRow } from "@/lib/navigator/study";

const row = (participant: string, approach: TaskRow["approach"], seconds: number, success = true): TaskRow => ({ participant, approach, taskId: `${participant}-${approach}-${seconds}`, success, gaveUp: false, elapsedMs: seconds * 1000, clicks: 3, queries: 1, corrections: 0, modelCalls: approach === "ai" ? 2 : 0 });

describe("Business impact section", () => {
  it("reports no figures and no verdict before anyone has taken part", () => {
    render(<NavigatorBusinessImpact report={{ generatedAt: null, participants: [], rows: [], feedback: [], creditsPerModelCall: null, costSource: null }} />);
    expect(screen.getByTestId("impact-pending").textContent).toContain("No participant sessions have been recorded yet");
    expect(screen.getByTestId("impact-verdict").textContent).toContain("Not answered yet");
    expect(screen.queryByText("Projected savings")).toBeNull();
  });
  const seconds = { manual: 50, rules: 25, ai: 40 } as const;
  const session = (participant: string, tasks = 12): TaskRow[] => planFor(0).flatMap(block => block.tasks.map((task, index) => ({ ...row(participant, block.approach, seconds[block.approach]), taskId: task.id, ...(block.approach !== "manual" && index === 3 ? { queries: 2, corrections: 1 } : {}) }))).slice(0, tasks);
  it("keeps the measured difference and the projected hours apart, shows right-first-time and marks small groups as preliminary", () => {
    const report: StudyReport = { generatedAt: "2027-01-10T10:00:00.000Z", participants: [{ id: "P1", familiar: false }, { id: "P2", familiar: true }], rows: [...session("P1"), ...session("P2")], feedback: [{ participant: "P1", approach: "ai", rating: 4, comment: "Quick once I knew what to type." }], creditsPerModelCall: null, costSource: null };
    render(<NavigatorBusinessImpact report={report} />);
    expect(screen.getByTestId("impact-sample").textContent).toContain("Preliminary: 2 participants (1 new to the project), 24 tasks");
    // Each assistant completed 8 of 8 tasks, 6 of them without a repeat question.
    expect(screen.getAllByText("8 of 8 (100%)")).toHaveLength(4);
    expect(screen.getAllByText("6 of 8 (75%)")).toHaveLength(2);
    // 25 seconds saved × 20 lookups × 10 people × 21 days ÷ 3600 = 29.2 hours.
    expect(screen.getByTestId("impact-hours-rules").textContent).toContain("29.2 working hours saved per month");
    expect(screen.getByText("Projection · not a measurement")).toBeTruthy();
    expect(screen.getByText(/not yet known\. The AI assistant made 16 AI requests for 8 correct tasks/)).toBeTruthy();
    expect(screen.getByTestId("impact-verdict").textContent).toContain("2 have so far");
    expect(screen.getByText(/Quick once I knew what to type/)).toBeTruthy();
  });
  it("leaves unfinished sessions out of the figures and the recommendation", () => {
    const people = ["P1", "P2", "P3"].map(id => ({ id, familiar: false }));
    const report: StudyReport = { generatedAt: "2027-01-10T10:00:00.000Z", participants: people, rows: [...session("P1"), ...session("P2"), ...session("P3", 11)], feedback: [], creditsPerModelCall: null, costSource: null };
    render(<NavigatorBusinessImpact report={report} />);
    expect(screen.getByTestId("impact-sample").textContent).toContain("Preliminary: 2 participants (2 new to the project), 24 tasks");
    expect(screen.getByTestId("impact-sample").textContent).toContain("1 unfinished session is left out because not all 12 tasks were done.");
    expect(screen.getByTestId("impact-verdict").textContent).toContain("Not answered yet");
  });
  it("reports no figures when sessions were started but none was finished", () => {
    render(<NavigatorBusinessImpact report={{ generatedAt: "2027-01-10T10:00:00.000Z", participants: [{ id: "P1", familiar: false }], rows: session("P1", 5), feedback: [], creditsPerModelCall: null, costSource: null }} />);
    expect(screen.getByTestId("impact-pending").textContent).toContain("No participant has finished a full session yet.");
    expect(screen.getByTestId("impact-unfinished").textContent).toContain("1 unfinished session is left out");
    expect(screen.queryByText("Projected savings")).toBeNull();
  });
});
