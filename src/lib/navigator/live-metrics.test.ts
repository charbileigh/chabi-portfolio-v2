import { expect, it } from "vitest";
import { liveMetrics } from "./live-metrics";
import type { StoredAuditEvent } from "./audit";
it("keeps old timings unknown and uses AI attempts as the fallback denominator", () => {
  const events = [{ router: "rules", outcome: "success", tool: "find_destination", elapsedMs: null }, { router: "rules-fallback", outcome: "failure", tool: "get_service_summary", elapsedMs: 100 }, { router: "model", outcome: "denied", tool: "none", elapsedMs: 300 }] as StoredAuditEvent[];
  expect(liveMetrics(events)).toEqual({ requests: 3, timed: 2, failures: 1, modelAttempts: 2, fallbacks: 1, fallbackRate: 0.5, averageMs: 200, p95Ms: 300, tools: { find_destination: 1, get_service_summary: 1, none: 1 } });
  expect(liveMetrics([])).toMatchObject({ averageMs: null, p95Ms: null, fallbackRate: null });
});
