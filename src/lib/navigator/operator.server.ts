import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import { AUDIT_PAGE_SIZE, AUDIT_READ, buildAuditRecord, recordAudit, type AuditRead, type AuditRouter, type AuditStore, type AuditWrite, type StoredAuditEvent } from "./audit";
import { databaseAuditStore } from "./audit.server";
import type { Outcome } from "./engine";
import { runNavigator, type NavigatorReply, type RulesReply } from "./model.server";
import { NAVIGATOR_TENANTS, sessionForMembership, type Membership, type NavigatorRole, type NavigatorTenant, type OperatorAsk } from "./operator";

type UserClient = SupabaseClient<Database>;
export type MembershipSource = (userId: string) => Promise<Membership | null>;

/** Short anonymous label for an account, so the log can tell people apart without showing who they are. */
export async function actorCode(userId: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`navigator:${userId}`)));
  return `U-${[...digest.slice(0, 3)].map(byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
}

/** Reads the caller's own membership with the caller's own access; the database returns no other account's row. */
export async function loadMembership(supabase: UserClient, userId: string): Promise<Membership | null> {
  const { data, error } = await supabase.from("navigator_memberships").select("tenant_id, role").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data || !NAVIGATOR_TENANTS.includes(data.tenant_id as NavigatorTenant)) return null;
  return { tenant: data.tenant_id as NavigatorTenant, role: data.role, code: await actorCode(userId) };
}

/** Creates the membership once. An existing membership is returned unchanged, so a second choice cannot move the account. */
export async function joinOrganisation(supabase: UserClient, userId: string, tenant: NavigatorTenant, role: NavigatorRole): Promise<Membership> {
  const existing = await loadMembership(supabase, userId);
  if (existing) return existing;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("navigator_memberships").insert({ user_id: userId, tenant_id: tenant, role });
  if (error && error.code !== "23505") throw new Error(error.message);
  const created = await loadMembership(supabase, userId);
  if (!created) throw new Error("Membership was not created");
  return created;
}

export type OperatorReply = (NavigatorReply | RulesReply) & { audit: AuditWrite };

/** Answers as the signed-in account. Tenant, role and the audit identity all come from the stored membership and the verified user id. */
export async function askAsOperator(userId: string, input: OperatorAsk, membership: MembershipSource, store: AuditStore = databaseAuditStore): Promise<OperatorReply | null> {
  const member = await membership(userId);
  if (!member) return null;
  // A retry is answered like any other request: the membership is read again and every check runs again.
  const session = sessionForMembership(member);
  const started = performance.now();
  const { reply, routing } = await runNavigator({ question: input.question, apiAvailable: input.apiAvailable, router: input.router, ...(input.previousReference ? { previousReference: input.previousReference } : {}), ...(input.needsChoice ? { needsChoice: true } : {}) }, session);
  // The account id doubles as the grouping handle, which also caps stored entries per account.
  const audit = await recordAudit(store, { ...buildAuditRecord(userId, input.requestId, session, reply.outcome, routing, userId, input.retryOf ?? null), elapsedMs: Math.max(0, performance.now() - started) });
  return { ...reply, audit };
}

const READ_COLUMNS = "created_at, request_id, tenant_id, session_id, router, tool, outcome, policy, api_calls, prompt_version, answer, elapsed_ms, retry_of";

/** Reads the log with the caller's own access, so the database applies the tenant rule; the role and tenant are checked here as well. */
export async function readOperatorAudit(supabase: UserClient, userId: string): Promise<AuditRead> {
  const member = await loadMembership(supabase, userId);
  if (!member) return { ok: false, reason: "Choose an organisation before reading the audit log." };
  if (!sessionForMembership(member).permissions.includes(AUDIT_READ)) return { ok: false, reason: "This account cannot read the audit log." };
  const { data, error } = await supabase.from("navigator_audit_events").select(READ_COLUMNS).eq("tenant_id", member.tenant).gte("created_at", new Date(Date.now() - 7 * 86400000).toISOString()).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(AUDIT_PAGE_SIZE);
  if (error) throw new Error(error.message);
  const events = (data ?? []).filter(row => row.tenant_id === member.tenant).map((row): StoredAuditEvent => ({
    createdAt: row.created_at, demoRunId: "", requestId: row.request_id, tenantId: row.tenant_id, sessionId: row.session_id, router: row.router as AuditRouter,
    tool: row.tool, outcome: row.outcome as Outcome["state"], policy: row.policy, apiCalls: row.api_calls, promptVersion: row.prompt_version, answer: row.answer, elapsedMs: row.elapsed_ms, retryOf: row.retry_of,
  }));
  return { ok: true, events };
}
