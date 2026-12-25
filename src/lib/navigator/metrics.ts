/**
 * Enterprise AI Navigator · monitoring figures calculated from recorded requests.
 * Pure and browser-safe. Cost is never estimated here: it stays null until billing records are supplied.
 */
export type Sample = { elapsedMs: number; passed: boolean; toolCorrect: boolean; fallback: boolean; outcome: string };
export type Summary = { requests: number; passed: number; failed: number; passRate: number; toolAccuracy: number; fallbacks: number; fallbackRate: number; averageMs: number; p95Ms: number; outcomes: Record<string, number> };

/** Nearest-rank percentile: the smallest recorded value that at least p% of requests did not exceed. */
export function percentile(values: readonly number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1))] ?? 0;
}

const ratio = (part: number, whole: number) => (whole ? Math.round((part / whole) * 1000) / 1000 : 0);

export function summarise(samples: readonly Sample[]): Summary {
  const requests = samples.length;
  const passed = samples.filter(sample => sample.passed).length;
  const fallbacks = samples.filter(sample => sample.fallback).length;
  const outcomes: Record<string, number> = {};
  for (const sample of samples) outcomes[sample.outcome] = (outcomes[sample.outcome] ?? 0) + 1;
  const times = samples.map(sample => sample.elapsedMs);
  return { requests, passed, failed: requests - passed, passRate: ratio(passed, requests), toolAccuracy: ratio(samples.filter(sample => sample.toolCorrect).length, requests), fallbacks, fallbackRate: ratio(fallbacks, requests), averageMs: requests ? Math.round((times.reduce((sum, value) => sum + value, 0) / requests) * 10) / 10 : 0, p95Ms: percentile(times, 95), outcomes };
}

/** Cost per successful request needs real billing data. Without it the answer is "not measured", never a guess. */
export const costPerSuccess = (billedCost: number | null, successes: number): number | null => (billedCost === null || successes === 0 ? null : billedCost / successes);
