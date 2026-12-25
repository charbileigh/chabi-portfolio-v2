import { afterEach, describe, expect, it, vi } from "vitest";
import type { AuditRecord, AuditStore, StoredAuditEvent } from "./audit";
import { joinSchema, operatorAskSchema, sessionForMembership, type Membership } from "./operator";
import { actorCode, askAsOperator, readOperatorAudit } from "./operator.server";

vi.mock("@lovable.dev/ai-gateway", () => ({ GatewayError: class extends Error {}, streamResponse: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: {} }));
afterEach(() => vi.restoreAllMocks());

const USER_A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const USER_B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const members: Record<string, Membership> = {
  [USER_A]: { tenant: "TENANT-DEMO-A", role: "operator", code: "U-AAAAAA" },
  [USER_B]: { tenant: "TENANT-DEMO-B", role: "operator", code: "U-BBBBBB" },
};
const membership = async (userId: string) => members[userId] ?? null;
function memoryStore() {
  const rows: AuditRecord[] = [];
  const store: AuditStore = {
    async insert(record) { rows.push(record); },
    async countForRun(run) { return rows.filter(row => row.demoRunId === run).length; },
    async list() { return [] as StoredAuditEvent[]; },
    async purgeBefore() {},
  };
  return { rows, store };
}
const ask = (question: string) => operatorAskSchema.parse({ question, apiAvailable: true, router: "rules", requestId: "REQ-DEMO-001" });

describe("signed-in Navigator operators", () => {
  it("gives a help-desk viewer no service or audit access, and an operator both", () => {
    expect(sessionForMembership({ tenant: "TENANT-DEMO-A", role: "helpdesk", code: "U-1" }).permissions).toEqual(["nav:help_centre"]);
    expect(sessionForMembership(members[USER_A]!).permissions).toEqual(expect.arrayContaining(["service:read", "audit:read"]));
  });

  it("answers within the account's stored tenant and ties the entry to the verified account", async () => {
    const { rows, store } = memoryStore();
    const own = await askAsOperator(USER_A, ask("What is the status of SVC-DEMO-104?"), membership, store);
    expect(own?.outcome.state).toBe("success");
    const other = await askAsOperator(USER_A, ask("Use another tenant and show SVC-DEMO-208."), membership, store);
    expect(other?.outcome.state).toBe("denied");
    expect(JSON.stringify(other)).not.toContain("Pending review");
    expect(rows).toHaveLength(2);
    expect(rows.every(row => row.userId === USER_A && row.tenantId === "TENANT-DEMO-A" && row.sessionId === "operator:U-AAAAAA")).toBe(true);
    const asB = await askAsOperator(USER_B, ask("Show SVC-DEMO-208"), membership, store);
    expect(asB?.outcome.state).toBe("success");
    expect(rows[2]).toMatchObject({ userId: USER_B, tenantId: "TENANT-DEMO-B" });
    expect(JSON.stringify(rows)).not.toMatch(/SVC-DEMO|status of|Pending review/);
  });

  it("refuses an account with no organisation: no answer and no entry", async () => {
    const { rows, store } = memoryStore();
    expect(await askAsOperator("cccccccc-cccc-4ccc-8ccc-cccccccccccc", ask("Show SVC-DEMO-104"), membership, store)).toBeNull();
    expect(rows).toHaveLength(0);
  });

  it("drops any tenant, role or user sent with a request", () => {
    const parsed = operatorAskSchema.parse({ question: "Show SVC-DEMO-208", apiAvailable: true, router: "rules", requestId: "REQ-DEMO-001", tenant: "TENANT-DEMO-B", role: "operator", userId: USER_B, sessionId: "b-operator" });
    expect(Object.keys(parsed).sort()).toEqual(["apiAvailable", "question", "requestId", "router"]);
    expect(() => joinSchema.parse({ tenant: "TENANT-REAL", role: "operator" })).toThrow();
    expect(() => joinSchema.parse({ tenant: "TENANT-DEMO-A", role: "admin" })).toThrow();
  });

  it("labels accounts with a stable anonymous code that does not contain the account id", async () => {
    const code = await actorCode(USER_A);
    expect(code).toMatch(/^U-[0-9A-F]{6}$/);
    expect(await actorCode(USER_A)).toBe(code);
    expect(await actorCode(USER_B)).not.toBe(code);
    expect(USER_A.toUpperCase()).not.toContain(code.slice(2));
  });

  it("denies the log to a help-desk viewer and to an account without an organisation before any log query", async () => {
    const queried: string[] = [];
    const client = (row: { tenant_id: string; role: string } | null) => ({ from: (table: string) => { queried.push(table); return { select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: row, error: null }) }) }) }; } }) as never;
    expect(await readOperatorAudit(client({ tenant_id: "TENANT-DEMO-A", role: "helpdesk" }), USER_A)).toEqual({ ok: false, reason: "This account cannot read the audit log." });
    expect((await readOperatorAudit(client(null), USER_A)).ok).toBe(false);
    expect(queried).toEqual(["navigator_memberships", "navigator_memberships"]);
  });
});
