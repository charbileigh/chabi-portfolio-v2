import type { Outcome, Session } from "./engine";

/**
 * Stored audit log rules (stage 4). Pure and storage-agnostic so the access rules are testable without a database.
 * An event holds decisions and identifiers only: never the question, record values, service references or model text.
 */
export const AUDIT_READ = "audit:read";
export const AUDIT_RETENTION_DAYS = 7;
/** A single demo run stops adding stored events at this size, so the public demo cannot fill the table. */
export const AUDIT_RUN_LIMIT = 200;
export const AUDIT_PAGE_SIZE = 50;

export type AuditRouter = "rules" | "model" | "rules-fallback";
export type AuditRecord = {
  demoRunId: string; requestId: string; tenantId: string; sessionId: string; router: AuditRouter;
  tool: string; outcome: Outcome["state"]; policy: string; apiCalls: number; promptVersion: string | null; answer: string | null;
  /** The signed-in account behind the request, or null for the no-sign-in demo. Written, never returned to a reader. */
  userId: string | null;
  /** Server decision time only; older events have no measurement. */
  elapsedMs?: number | null;
  /** Request ID of the original failed lookup when this request is a retry. A label for tracing only; it grants nothing. */
  retryOf?: string | null;
};
export type StoredAuditEvent = Omit<AuditRecord, "userId"> & { createdAt: string };
export type AuditWrite = { stored: boolean; reason: string | null };
export type AuditRead = { ok: true; events: StoredAuditEvent[] } | { ok: false; reason: string };

export interface AuditStore {
  insert(record: AuditRecord): Promise<void>;
  countForRun(demoRunId: string): Promise<number>;
  list(demoRunId: string, tenantId: string, limit: number): Promise<StoredAuditEvent[]>;
  purgeBefore(isoTime: string): Promise<void>;
}

/** A rejected proposal's reason can quote a key the model wrote; the stored entry keeps only the fixed part. */
export const storedPolicy = (policy: string) =>
  (/^model proposal rejected: unexpected argument/.test(policy) ? "model proposal rejected: unexpected argument; no tool run" : policy).slice(0, 200);

/** Tenant and user come from the server-side session only; nothing the caller typed can set them. */
export function buildAuditRecord(demoRunId: string, requestId: string, session: Session, result: Outcome, routing: { router: AuditRouter; promptVersion?: string; answer?: string }, userId: string | null = null, retryOf: string | null = null): AuditRecord {
  return {
    demoRunId, requestId, tenantId: session.tenant, sessionId: session.id, router: routing.router,
    tool: result.tool ?? "none", outcome: result.state, policy: storedPolicy(result.policy), apiCalls: result.apiCalls,
    promptVersion: routing.promptVersion ?? null, answer: routing.answer ?? null, userId, retryOf,
  };
}

/** Applies the retention rule, then appends. A storage failure never changes the answer; it is reported as not stored. */
export async function recordAudit(store: AuditStore, record: AuditRecord, now: Date = new Date()): Promise<AuditWrite> {
  try {
    await store.purgeBefore(new Date(now.getTime() - AUDIT_RETENTION_DAYS * 86_400_000).toISOString());
    if (await store.countForRun(record.demoRunId) >= AUDIT_RUN_LIMIT) return { stored: false, reason: "this demo run has reached its stored-event limit" };
    await store.insert(record);
    return { stored: true, reason: null };
  } catch (error) {
    console.error("Navigator audit store failed", error instanceof Error ? error.message : error);
    return { stored: false, reason: "the audit store was unavailable" };
  }
}

/** Reading needs audit:read, and returns only the reader's own tenant. The tenant filter is applied in the query and again here. */
export async function readAudit(store: AuditStore, demoRunId: string, session: Session): Promise<AuditRead> {
  if (!session.permissions.includes(AUDIT_READ)) return { ok: false, reason: "This account cannot read the audit log." };
  const events = await store.list(demoRunId, session.tenant, AUDIT_PAGE_SIZE);
  return { ok: true, events: events.filter(event => event.tenantId === session.tenant && event.demoRunId === demoRunId).slice(0, AUDIT_PAGE_SIZE) };
}
