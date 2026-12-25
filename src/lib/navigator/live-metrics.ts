import type { StoredAuditEvent } from "./audit";
import { percentile } from "./metrics";
/** Recent caller-authorised sample, not a whole-tenant aggregate or an accuracy score. */
export function liveMetrics(events: readonly StoredAuditEvent[]) {
  const times = events.flatMap(event => typeof event.elapsedMs === "number" && Number.isFinite(event.elapsedMs) && event.elapsedMs >= 0 ? [event.elapsedMs] : []);
  const modelAttempts = events.filter(event => event.router !== "rules").length;
  const fallbacks = events.filter(event => event.router === "rules-fallback").length;
  const tools: Record<string, number> = {};
  for (const event of events) tools[event.tool] = (tools[event.tool] ?? 0) + 1;
  return { requests: events.length, timed: times.length, failures: events.filter(event => event.outcome === "failure").length, modelAttempts, fallbacks, fallbackRate: modelAttempts ? fallbacks / modelAttempts : null, averageMs: times.length ? times.reduce((sum, n) => sum + n, 0) / times.length : null, p95Ms: times.length ? percentile(times, 95) : null, tools };
}
