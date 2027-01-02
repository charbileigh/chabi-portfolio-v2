import { afterEach, describe, expect, it, vi } from "vitest";
import { streamResponse } from "@lovable.dev/ai-gateway";
import type { AuditRecord, AuditStore, StoredAuditEvent } from "./audit";
import { demoSessions, handleQuestion } from "./engine";
import { handleNavigatorRequest } from "./model.server";
import { askAsOperator } from "./operator.server";
import { firstAttempt, isLookupFailure, LOOKUP_FAILURE_REASON, MAX_LOOKUP_RETRIES, nextRetry, retriesLeft, supportSummary, type LookupAttempt } from "./recovery";

vi.mock("@lovable.dev/ai-gateway", () => ({ GatewayError: class extends Error {}, streamResponse: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
afterEach(() => vi.resetAllMocks());

const RUN = "33333333-3333-4333-8333-333333333333";
const QUESTION = "What is the status of SVC-DEMO-104?";
function memoryStore() {
  const rows: StoredAuditEvent[] = [];
  const store: AuditStore = {
    async insert(record: AuditRecord) { rows.push({ ...record, createdAt: new Date(Date.now() + rows.length).toISOString() }); },
    async countForRun(run) { return rows.filter(row => row.demoRunId === run).length; },
    async list() { return rows; },
    async purgeBefore() {},
  };
  return { rows, store };
}
/** One request to the public endpoint, built the way the demo builds it: the saved question, the attempt's own ID and the original's ID. */
async function send(store: AuditStore, attempt: LookupAttempt, options: { apiAvailable: boolean; sessionId?: string; router?: "rules" | "model" }) {
  const response = await handleNavigatorRequest(new Request("http://localhost/x", { method: "POST", body: JSON.stringify({
    question: QUESTION, sessionId: options.sessionId ?? "a-operator", apiAvailable: options.apiAvailable, ...(options.router === "model" ? {} : { router: "rules" }), runId: RUN, requestId: attempt.requestId, ...(attempt.retryOf ? { retryOf: attempt.retryOf } : {}),
  }) }), store);
  return { status: response.status, body: await response.json() };
}
const id = (n: number) => `REQ-DEMO-${String(n).padStart(3, "0")}`;

describe("lookup failure recovery", () => {
  it("recovers on retry without retyping, as a separate audited request linked to the original", async () => {
    const { rows, store } = memoryStore();
    const first = firstAttempt(id(1));
    const failed = await send(store, first, { apiAvailable: false });
    expect(failed.body.outcome).toMatchObject({ state: "failure", tool: "get_service_summary", apiCalls: 1, fields: null });
    expect(failed.body.outcome.message).toContain("Your original question has been saved for this conversation.");
    expect(isLookupFailure(failed.body.outcome)).toBe(true);

    const retry = nextRetry(first, id(2))!;
    const recovered = await send(store, retry, { apiAvailable: true });
    expect(recovered.body.outcome).toMatchObject({ state: "success", tool: "get_service_summary", apiCalls: 1 });
    expect(recovered.body.outcome.fields.serviceId).toBe("SVC-DEMO-104");
    expect(rows.map(row => [row.requestId, row.retryOf, row.outcome])).toEqual([[id(1), null, "failure"], [id(2), id(1), "success"]]);
    expect(JSON.stringify(rows)).not.toMatch(/SVC-DEMO|status of|Active/);
  });

  it("logs every repeated failure separately and stops offering retries at the limit", async () => {
    const { rows, store } = memoryStore();
    let attempt: LookupAttempt | null = firstAttempt(id(1));
    let requests = 0;
    while (attempt) {
      requests += 1;
      const reply = await send(store, attempt, { apiAvailable: false });
      expect(reply.body.outcome.state).toBe("failure");
      expect(reply.body.audit).toEqual({ stored: true, reason: null });
      attempt = nextRetry(attempt, id(requests + 1));
    }
    expect(requests).toBe(1 + MAX_LOOKUP_RETRIES);
    expect(new Set(rows.map(row => row.requestId)).size).toBe(1 + MAX_LOOKUP_RETRIES);
    expect(rows.slice(1).every(row => row.retryOf === id(1) && row.outcome === "failure" && row.apiCalls === 1)).toBe(true);
    const last: LookupAttempt = { requestId: id(4), retryOf: id(1), attempt: MAX_LOOKUP_RETRIES };
    expect(retriesLeft(last)).toBe(0);
    expect(nextRetry(last, id(5))).toBeNull();
  });

  it("never reuses a request ID for a retry", () => {
    const first = firstAttempt(id(1));
    expect(nextRetry(first, id(1))).toBeNull();
    expect(nextRetry(first, "REQ-1")).toBeNull();
    expect(nextRetry(nextRetry(first, id(2))!, id(1))).toBeNull();
    expect(nextRetry(nextRetry(first, id(2))!, id(3))).toEqual({ requestId: id(3), retryOf: id(1), attempt: 2 });
  });

  it("checks access again on every retry: a user without service access is refused before the platform is called", async () => {
    const { rows, store } = memoryStore();
    const first = firstAttempt(id(1));
    await send(store, first, { apiAvailable: false });
    const retry = await send(store, nextRetry(first, id(2))!, { apiAvailable: true, sessionId: "a-helpdesk" });
    expect(retry.body.outcome).toMatchObject({ state: "denied", apiCalls: 0, fields: null });
    expect(retry.body.outcome.policy).toContain("session lacks service:read");
    expect(rows[1]).toMatchObject({ requestId: id(2), retryOf: id(1), sessionId: "a-helpdesk", outcome: "denied", apiCalls: 0 });
  });

  it("checks the tenant again on every retry: another organisation's retry returns no record", async () => {
    const { rows, store } = memoryStore();
    const first = firstAttempt(id(1));
    await send(store, first, { apiAvailable: false });
    const retry = await send(store, nextRetry(first, id(2))!, { apiAvailable: true, sessionId: "b-operator" });
    expect(retry.body.outcome).toMatchObject({ state: "denied", fields: null });
    expect(JSON.stringify(retry.body)).not.toMatch(/Active|Demo region/);
    expect(rows[1]).toMatchObject({ tenantId: "TENANT-DEMO-B", outcome: "denied", retryOf: id(1) });
  });

  it("a restricted user's failed request cannot be turned into a lookup by claiming it is a retry", async () => {
    const { store } = memoryStore();
    const reply = await send(store, { requestId: id(9), retryOf: id(1), attempt: 1 }, { apiAvailable: false, sessionId: "a-helpdesk" });
    expect(reply.body.outcome).toMatchObject({ state: "denied", apiCalls: 0 });
    expect(isLookupFailure(reply.body.outcome)).toBe(false);
  });

  it("asks the AI model again on a retry instead of replaying its earlier proposal", async () => {
    async function* output(text: string) { yield { type: "response.output_text.delta", delta: text }; yield { type: "response.completed" }; }
    vi.mocked(streamResponse).mockImplementation((async () => output('{"action":"get_service_summary","route_key":"","service_id":"SVC-DEMO-104"}')) as never);
    const { rows, store } = memoryStore();
    const first = firstAttempt(id(1));
    const failed = await send(store, first, { apiAvailable: false, router: "model" });
    expect(failed.body.outcome.state).toBe("failure");
    expect(streamResponse).toHaveBeenCalledTimes(1);
    const denied = await send(store, nextRetry(first, id(2))!, { apiAvailable: true, router: "model", sessionId: "a-helpdesk" });
    expect(denied.body.outcome).toMatchObject({ state: "denied", apiCalls: 0 });
    expect(streamResponse).toHaveBeenCalledTimes(2);
    expect(rows.map(row => row.router)).toEqual(["model", "model"]);
  });

  it("rejects a malformed original request ID and stores nothing", async () => {
    const { rows, store } = memoryStore();
    const reply = await send(store, { requestId: id(2), retryOf: "REQ-DEMO-1; DROP", attempt: 1 }, { apiAvailable: true });
    expect(reply.status).toBe(400);
    expect(rows).toHaveLength(0);
  });

  it("re-reads the signed-in membership on a retry and ties the entry to the account", async () => {
    const { rows, store } = memoryStore();
    const input = { question: QUESTION, apiAvailable: false, router: "rules" as const, requestId: id(1) };
    const operator = async () => ({ tenant: "TENANT-DEMO-A" as const, role: "operator" as const, code: "U-AAAAAA" });
    const helpdesk = async () => ({ tenant: "TENANT-DEMO-A" as const, role: "helpdesk" as const, code: "U-AAAAAA" });
    expect((await askAsOperator("user-1", input, operator, store))?.outcome.state).toBe("failure");
    const retry = await askAsOperator("user-1", { ...input, apiAvailable: true, requestId: id(2), retryOf: id(1) }, helpdesk, store);
    expect(retry?.outcome).toMatchObject({ state: "denied", apiCalls: 0 });
    expect(rows[1]).toMatchObject({ requestId: id(2), retryOf: id(1), userId: "user-1", outcome: "denied" });
    expect(await askAsOperator("user-1", { ...input, requestId: id(3), retryOf: id(1) }, async () => null, store)).toBeNull();
    expect(rows).toHaveLength(2);
  });

  it("offers recovery only for a lookup that reached the platform and timed out", () => {
    const [operator, helpdesk] = demoSessions;
    expect(isLookupFailure(handleQuestion(QUESTION, operator!, { apiAvailable: false }))).toBe(true);
    expect(isLookupFailure(handleQuestion(QUESTION, helpdesk!, { apiAvailable: false }))).toBe(false);
    expect(isLookupFailure(handleQuestion("Where can I view service status?", operator!, { apiAvailable: false }))).toBe(false);
    expect(isLookupFailure({ state: "failure", message: "", tool: null, policy: "no server reply; no tool run", apiCalls: 0, fields: null, destination: null })).toBe(false);
  });

  it("writes a support summary with the request ID and failure reason, and nothing from the question or record", () => {
    const retry = nextRetry(firstAttempt(id(3)), id(4))!;
    const text = supportSummary({ attempt: retry, askedAs: "Operator · TENANT-DEMO-A", router: "Rule-based router (no AI model)", occurredAt: "2027-01-02T08:00:00.000Z", stored: true });
    expect(text).toContain("Request ID: REQ-DEMO-004");
    expect(text).toContain("Original request ID: REQ-DEMO-003");
    expect(text).toContain(`Failure reason: ${LOOKUP_FAILURE_REASON}`);
    expect(text).toContain("Attempts so far: 2 (1 original, 1 retry)");
    expect(text).not.toMatch(/SVC-DEMO|status of|Active|Demo region/);
    expect(supportSummary({ attempt: firstAttempt(id(3)), askedAs: "x", router: "y", occurredAt: "z", stored: false })).toContain("Audit log entry: not stored");
  });
});
