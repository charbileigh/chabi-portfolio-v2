import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { readAudit, type AuditRouter, type AuditStore, type StoredAuditEvent } from "./audit";
import { demoSessions, type Outcome } from "./engine";

const COLUMNS = "created_at, demo_run_id, request_id, tenant_id, session_id, router, tool, outcome, policy, api_calls, prompt_version, answer, elapsed_ms, retry_of";

/**
 * Database-backed audit store. The table has no browser access at all (row-level security with no policies),
 * so this server-only client is the single way in, and every read passes through readAudit's permission and tenant checks.
 */
export const databaseAuditStore: AuditStore = {
  async insert(record) {
    const { error } = await supabaseAdmin.from("navigator_audit_events").insert({
      demo_run_id: record.demoRunId, request_id: record.requestId, tenant_id: record.tenantId, session_id: record.sessionId, router: record.router,
      tool: record.tool, outcome: record.outcome, policy: record.policy, api_calls: record.apiCalls, prompt_version: record.promptVersion, answer: record.answer, user_id: record.userId, elapsed_ms: record.elapsedMs ?? null, retry_of: record.retryOf ?? null,
    });
    if (error) throw new Error(error.message);
  },
  async countForRun(demoRunId) {
    const { count, error } = await supabaseAdmin.from("navigator_audit_events").select("id", { count: "exact", head: true }).eq("demo_run_id", demoRunId);
    if (error) throw new Error(error.message);
    return count ?? 0;
  },
  async list(demoRunId, tenantId, limit) {
    const { data, error } = await supabaseAdmin.from("navigator_audit_events").select(COLUMNS).eq("demo_run_id", demoRunId).eq("tenant_id", tenantId).is("user_id", null).order("created_at", { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return (data ?? []).map((row): StoredAuditEvent => ({
      createdAt: row.created_at, demoRunId: row.demo_run_id, requestId: row.request_id, tenantId: row.tenant_id, sessionId: row.session_id, router: row.router as AuditRouter,
      tool: row.tool, outcome: row.outcome as Outcome["state"], policy: row.policy, apiCalls: row.api_calls, promptVersion: row.prompt_version, answer: row.answer, elapsedMs: row.elapsed_ms, retryOf: row.retry_of,
    }));
  },
  async purgeBefore(isoTime) {
    const { error } = await supabaseAdmin.from("navigator_audit_events").delete().lt("created_at", isoTime);
    if (error) throw new Error(error.message);
  },
};

const readSchema = z.object({ runId: z.string().uuid(), sessionId: z.string().max(40) });
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** Public demo endpoint: returns stored audit events for one demo run, only for a demo user allowed to read them and only for that user's tenant. */
export async function handleAuditRead(request: Request, store: AuditStore = databaseAuditStore): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request." }); }
  const parsed = readSchema.safeParse(body);
  if (!parsed.success) return json(400, { error: "Invalid request." });
  const session = demoSessions.find(item => item.id === parsed.data.sessionId);
  if (!session) return json(400, { error: "Unknown demo session." });
  try {
    const result = await readAudit(store, parsed.data.runId, session);
    return result.ok ? json(200, { events: result.events }) : json(403, { error: result.reason });
  } catch (error) {
    console.error("Navigator audit read failed", error instanceof Error ? error.message : error);
    return json(503, { error: "The audit log could not be read. Try again." });
  }
}
