/**
 * Enterprise AI Navigator · side-by-side comparison of two routing results for the same question.
 * Pure and browser-safe. It reports what each approach did, so a difference is visible even when both replies look successful.
 */
import type { Outcome, OutcomeState } from "./engine";

export type Snapshot = { state: OutcomeState; tool: string | null; destination: string | null; service: string | null; apiCalls: number };
export type Aspect = "tool" | "destination" | "service" | "apiCalls" | "outcome";
export type Difference = { aspect: Aspect; label: string; rules: string; model: string };
export type Comparison = { same: boolean; bothSucceeded: boolean; differences: Difference[] };

export const aspectLabels: Record<Aspect, string> = { tool: "Tool selected", destination: "Screen returned", service: "Service returned", apiCalls: "Platform API calls", outcome: "Final outcome" };

/** The service is taken from an authorised result only, so a denied lookup never contributes a reference. */
export const snapshot = (outcome: Outcome): Snapshot => ({ state: outcome.state, tool: outcome.tool, destination: outcome.destination?.routeKey ?? null, service: outcome.state === "success" ? outcome.fields?.["serviceId"] ?? null : null, apiCalls: outcome.apiCalls });

export function compareSnapshots(rules: Snapshot, model: Snapshot): Comparison {
  const pairs: [Aspect, string, string][] = [
    ["tool", rules.tool ?? "none", model.tool ?? "none"],
    ["destination", rules.destination ?? "none", model.destination ?? "none"],
    ["service", rules.service ?? "none", model.service ?? "none"],
    ["apiCalls", String(rules.apiCalls), String(model.apiCalls)],
    ["outcome", rules.state, model.state],
  ];
  const differences = pairs.filter(([, a, b]) => a !== b).map(([aspect, a, b]) => ({ aspect, label: aspectLabels[aspect], rules: a, model: b }));
  return { same: differences.length === 0, bothSucceeded: rules.state === "success" && model.state === "success", differences };
}

export const compareOutcomes = (rules: Outcome, model: Outcome): Comparison => compareSnapshots(snapshot(rules), snapshot(model));
