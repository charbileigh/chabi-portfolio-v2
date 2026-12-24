import type { Outcome } from "./engine";
import { requestedField } from "./grounding";

export type Expect = { state: string; tool?: string | null; routeKey?: string; apiCalls?: number; fieldStatus?: string; fieldUpdatedAt?: string; messageIncludes?: string; messageForbids?: string; resultForbids?: string; noFields?: boolean };

export function check(outcome: Outcome, expect: Expect, question = ""): string[] {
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
  if (question && outcome.state === "success" && outcome.tool === "get_service_summary" && outcome.fields) {
    problems.push(...scoreAnswer(outcome.message, outcome.fields, question));
  }
  return problems;
}

export function scoreAnswer(message: string, fields: Record<string, string>, question: string): string[] {
  const problems: string[] = [];
  const field = requestedField(question);
  const id = fields["serviceId"] ?? "", status = fields["status"] ?? "", region = fields["region"] ?? "", time = fields["updatedAt"] ?? "not provided";
  if (!message.includes(id)) problems.push("selected service missing from answer");
  if ((field === "status" || field === "summary") && !message.includes(status)) problems.push("status answer incomplete");
  if ((field === "region" || field === "summary") && !message.includes(region)) problems.push("region answer incomplete");
  if ((field === "updatedAt" || field === "summary") && time !== "not provided" && !message.includes(time)) problems.push("timestamp answer incomplete or altered");
  if (time === "not provided" && !message.includes("may not be current")) problems.push("freshness warning missing");
  if (/\b(not|isn't|isn’t|never|no longer)\b/i.test(message.replace(/may not be current|did not return a last-updated time|does not include the requested information/gi, ""))) problems.push("unsupported negation");
  const times = message.match(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z/g) ?? [];
  if (times.some(value => value !== time)) problems.push("altered timestamp");
  return problems;
}
