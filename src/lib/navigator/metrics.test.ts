import { describe, expect, it } from "vitest";
import { costPerSuccess, percentile, summarise, type Sample } from "./metrics";

const sample = (elapsedMs: number, extra: Partial<Sample> = {}): Sample => ({ elapsedMs, passed: true, toolCorrect: true, fallback: false, outcome: "success", ...extra });

describe("monitoring figures", () => {
  it("uses the nearest-rank 95th percentile", () => {
    const values = Array.from({ length: 20 }, (_, index) => (index + 1) * 10);
    expect(percentile(values, 95)).toBe(190);
    expect(percentile([5], 95)).toBe(5);
    expect(percentile([], 95)).toBe(0);
  });

  it("calculates average time, pass, tool-selection and fallback rates", () => {
    const summary = summarise([sample(100), sample(200), sample(300, { passed: false, toolCorrect: false, outcome: "clarify" }), sample(400, { fallback: true, outcome: "denied" })]);
    expect(summary).toMatchObject({ requests: 4, passed: 3, failed: 1, passRate: 0.75, toolAccuracy: 0.75, fallbacks: 1, fallbackRate: 0.25, averageMs: 250, p95Ms: 400 });
    expect(summary.outcomes).toEqual({ success: 2, clarify: 1, denied: 1 });
  });

  it("reports cost only when billing data exists", () => {
    expect(costPerSuccess(null, 10)).toBeNull();
    expect(costPerSuccess(2, 0)).toBeNull();
    expect(costPerSuccess(2, 8)).toBe(0.25);
  });
});
