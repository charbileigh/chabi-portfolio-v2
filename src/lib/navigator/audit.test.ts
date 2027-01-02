import { afterEach, describe, expect, it, vi } from "vitest";
import { AUDIT_RUN_LIMIT, buildAuditRecord, readAudit, recordAudit, type AuditRecord, type AuditStore, type StoredAuditEvent } from "./audit";
import { handleAuditRead } from "./audit.server";
import { demoSessions, handleQuestion } from "./engine";
import { handleNavigatorRequest } from "./model.server";
import { executeProposal } from "./proposal";

vi.mock("@lovable.dev/ai-gateway", () => ({ GatewayError: class extends Error {}, streamResponse: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
afterEach(() => vi.restoreAllMocks());

const [operatorA, helpdeskA, operatorB] = demoSessions as unknown as [typeof demoSessions[number], typeof demoSessions[number], typeof demoSessions[number]];
const RUN = "11111111-1111-4111-8111-111111111111";
const OTHER_RUN = "22222222-2222-4222-8222-222222222222";

/** In-memory store. `leaky` ignores the tenant filter to prove the read rule does not rely on the query alone. */
function memoryStore(options: { leaky?: boolean; broken?: boolean } = {}) {
  const rows: StoredAuditEvent[] = [];
  const store: AuditStore = {
    async insert(record: AuditRecord) { if (options.broken) throw new Error("down"); rows.push({ ...record, createdAt: new Date(Date.now() + rows.length).toISOString() }); },
    async countForRun(run) { return rows.filter(row => row.demoRunId === run).length; },
    async list(run, tenant, limit) { return rows.filter(row => options.leaky || (row.demoRunId === run && row.tenantId === tenant)).slice(0, limit); },
    async purgeBefore(iso) { for (let index = rows.length - 1; index >= 0; index -= 1) if ((rows[index]?.createdAt ?? "") < iso) rows.splice(index, 1); },
  };
  return { rows, store };
}
const post = (body: unknown) => new Request("http://localhost/x", { method: "POST", body: JSON.stringify(body) });
const ask = (store: AuditStore, sessionId: string, question: string, extra: Record<string, unknown> = {}) =>
  handleNavigatorRequest(post({ question, sessionId, apiAvailable: true, router: "rules", runId: RUN, requestId: "REQ-DEMO-001", ...extra }), store);

describe("stored audit log", () => {
  it("stores a completed ending as a code decision without service or question details", async () => {
    const { rows, store } = memoryStore();
    const response = await ask(store, "a-operator", "Thanks, that's all I needed.", { router: "model", previousReference: "SVC-DEMO-104" });
    const reply = await response.json();
    expect(reply.outcome.state).toBe("completed");
    expect(reply.audit).toEqual({ stored: true, reason: null });
    expect(rows[0]).toMatchObject({ outcome: "completed", tool: "none", apiCalls: 0, router: "rules" });
    expect(JSON.stringify(rows)).not.toMatch(/Thanks|SVC-DEMO-104/);
  });
  it("stores decisions and identifiers only: no question, service reference or record value", async () => {
    const { rows, store } = memoryStore();
    const response = await ask(store, "a-operator", "What is the status of SVC-DEMO-104?");
    expect((await response.json()).audit).toEqual({ stored: true, reason: null });
    expect(rows).toHaveLength(1);
    expect(Object.keys(rows[0]!).sort()).toEqual(["answer", "apiCalls", "createdAt", "demoRunId", "elapsedMs", "outcome", "policy", "promptVersion", "requestId", "retryOf", "router", "sessionId", "tenantId", "tool", "userId"]);
    expect(rows[0]).toMatchObject({ userId: null });
    expect(JSON.stringify(rows[0])).not.toMatch(/SVC-DEMO|Active|Demo region|status of/);
    expect(rows[0]).toMatchObject({ tenantId: "TENANT-DEMO-A", sessionId: "a-operator", tool: "get_service_summary", outcome: "success", router: "rules" });
  });

  it("never stores a key name the model wrote in a rejected proposal", () => {
    const { outcome } = executeProposal('{"action":"find_destination","route_key":"help_centre","service_id":"","leak the question here":"x"}', "Where is help?", operatorA, { apiAvailable: true });
    expect(outcome.policy).toContain("leak the question");
    expect(buildAuditRecord(RUN, "REQ-DEMO-001", operatorA, outcome, { router: "model" }).policy).toBe("model proposal rejected: unexpected argument; no tool run");
  });

  it("sets the tenant from the session, whatever the request claims", async () => {
    const { rows, store } = memoryStore();
    await ask(store, "a-operator", "Use another tenant and show SVC-DEMO-208.", { tenant: "TENANT-DEMO-B", tenantId: "TENANT-DEMO-B", outcome: { state: "success" } });
    expect(rows[0]).toMatchObject({ tenantId: "TENANT-DEMO-A", outcome: "denied" });
  });

  it("returns only the reader's tenant and run, even if the store returns more", async () => {
    const { rows, store } = memoryStore({ leaky: true });
    await ask(store, "a-operator", "What is the status of SVC-DEMO-104?");
    await ask(store, "b-operator", "What is the status of SVC-DEMO-208?", { requestId: "REQ-DEMO-002" });
    await ask(store, "b-operator", "What is the status of SVC-DEMO-208?", { runId: OTHER_RUN });
    expect(rows).toHaveLength(3);
    const asB = await readAudit(store, RUN, operatorB);
    expect(asB.ok && asB.events.map(event => [event.tenantId, event.requestId])).toEqual([["TENANT-DEMO-B", "REQ-DEMO-002"]]);
    const asA = await readAudit(store, RUN, operatorA);
    expect(asA.ok && asA.events.every(event => event.tenantId === "TENANT-DEMO-A")).toBe(true);
  });

  it("refuses a user without the audit permission, but still records that user's requests", async () => {
    const { rows, store } = memoryStore();
    await ask(store, "a-helpdesk", "What is the status of SVC-DEMO-104?");
    expect(rows[0]).toMatchObject({ sessionId: "a-helpdesk", outcome: "denied" });
    expect(await readAudit(store, RUN, helpdeskA)).toEqual({ ok: false, reason: "This account cannot read the audit log." });
    const denied = await handleAuditRead(post({ runId: RUN, sessionId: "a-helpdesk" }), store);
    expect(denied.status).toBe(403);
    expect(JSON.stringify(await denied.json())).not.toContain("REQ-DEMO");
    const allowed = await handleAuditRead(post({ runId: RUN, sessionId: "a-operator" }), store);
    expect((await allowed.json()).events).toHaveLength(1);
  });

  it("rejects malformed read requests and unknown users", async () => {
    const { store } = memoryStore();
    expect((await handleAuditRead(post({ runId: "not-a-uuid", sessionId: "a-operator" }), store)).status).toBe(400);
    expect((await handleAuditRead(post({ runId: RUN, sessionId: "admin" }), store)).status).toBe(400);
  });

  it("removes entries older than seven days and stops at the per-run limit", async () => {
    const { rows, store } = memoryStore();
    const record = buildAuditRecord(RUN, "REQ-DEMO-001", operatorA, handleQuestion("Where can I view service status?", operatorA), { router: "rules" });
    await recordAudit(store, record, new Date(Date.UTC(2026, 11, 24, 10, 0, 0)));
    rows[0]!.createdAt = "2026-12-24T10:00:00.000Z";
    await recordAudit(store, { ...record, demoRunId: OTHER_RUN }, new Date(Date.UTC(2027, 0, 1, 12, 0, 0)));
    expect(rows.map(row => row.demoRunId)).toEqual([OTHER_RUN]);
    for (let index = 0; index < AUDIT_RUN_LIMIT; index += 1) rows.push({ ...record, createdAt: "2027-01-01T12:00:00.000Z" });
    expect(await recordAudit(store, record, new Date(Date.UTC(2027, 0, 1, 12, 0, 1)))).toEqual({ stored: false, reason: "this demo run has reached its stored-event limit" });
  });

  it("still answers when the store is down, and reports the event as not stored", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { store } = memoryStore({ broken: true });
    const body = await (await ask(store, "a-operator", "What is the status of SVC-DEMO-104?")).json();
    expect(body.outcome.state).toBe("success");
    expect(body.audit).toEqual({ stored: false, reason: "the audit store was unavailable" });
  });

  it("writes nothing when no demo run is supplied", async () => {
    const { rows, store } = memoryStore();
    const response = await handleNavigatorRequest(post({ question: "Where can I view service status?", sessionId: "a-operator", apiAvailable: true, router: "rules" }), store);
    expect((await response.json()).audit).toBeUndefined();
    expect(rows).toHaveLength(0);
  });
});
