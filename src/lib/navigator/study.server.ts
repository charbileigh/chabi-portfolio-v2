import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { isCorrect, planFor, studyRequestSchema, taskById, type StudyRequest } from "./study";

/** What the handler needs from storage. The tables have no browser access, so this server-only store is the single way in. */
export type StudyStore = {
  invite(code: string): Promise<{ participant: string; planIndex: number } | null>;
  start(code: string, familiar: boolean): Promise<void>;
  recorded(participant: string): Promise<string[]>;
  /** Returns false when this participant already has a result for the task; the first attempt is the one that counts. */
  saveTask(row: { participant: string; approach: string; taskId: string; position: number; success: boolean; gaveUp: boolean; elapsedMs: number; clicks: number; queries: number; corrections: number; modelCalls: number }): Promise<boolean>;
  saveFeedback(row: { participant: string; approach: string; rating: number; comment: string | null }): Promise<boolean>;
};

const duplicate = (error: { code?: string; message: string } | null) => {
  if (!error) return true;
  if (error.code === "23505") return false;
  throw new Error(error.message);
};

export const databaseStudyStore: StudyStore = {
  async invite(code) {
    const { data, error } = await supabaseAdmin.from("navigator_study_invites").select("participant, plan_index").eq("code", code).maybeSingle();
    if (error) throw new Error(error.message);
    return data ? { participant: data.participant, planIndex: data.plan_index } : null;
  },
  async start(code, familiar) {
    const { error } = await supabaseAdmin.from("navigator_study_invites").update({ familiar, started_at: new Date().toISOString() }).eq("code", code).is("started_at", null);
    if (error) throw new Error(error.message);
  },
  async recorded(participant) {
    const { data, error } = await supabaseAdmin.from("navigator_study_tasks").select("task_id").eq("participant", participant);
    if (error) throw new Error(error.message);
    return (data ?? []).map(row => row.task_id);
  },
  async saveTask(row) {
    const { error } = await supabaseAdmin.from("navigator_study_tasks").insert({ participant: row.participant, approach: row.approach, task_id: row.taskId, position: row.position, success: row.success, gave_up: row.gaveUp, elapsed_ms: row.elapsedMs, clicks: row.clicks, queries: row.queries, corrections: row.corrections, model_calls: row.modelCalls });
    return duplicate(error);
  },
  async saveFeedback(row) {
    const { error } = await supabaseAdmin.from("navigator_study_feedback").insert(row);
    return duplicate(error);
  },
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/**
 * Public study endpoint. Nothing is saved without a valid invitation code, and the participant label, the approach
 * a task belongs to and whether the answer was right are all decided here, never taken from the browser.
 */
export async function handleStudyRequest(request: Request, store: StudyStore = databaseStudyStore): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request." }); }
  const parsed = studyRequestSchema.safeParse(body);
  if (!parsed.success) return json(400, { error: "Invalid request." });
  const input: StudyRequest = parsed.data;
  try {
    const invite = await store.invite(input.code);
    if (!invite) return json(403, { error: "This study link is not valid." });
    const plan = planFor(invite.planIndex);
    if (input.action === "start") {
      await store.start(input.code, input.familiar);
      return json(200, { participant: invite.participant, planIndex: invite.planIndex, recorded: await store.recorded(invite.participant) });
    }
    if (input.action === "feedback") {
      const saved = await store.saveFeedback({ participant: invite.participant, approach: input.approach, rating: input.rating, comment: input.comment ? input.comment : null });
      return json(200, { saved });
    }
    const task = taskById(input.taskId);
    const block = plan.findIndex(item => item.approach === input.approach && item.set === task?.set);
    if (!task || block < 0) return json(400, { error: "That task is not part of this participant’s plan." });
    const position = block * 4 + (plan[block]?.tasks.findIndex(item => item.id === task.id) ?? 0) + 1;
    const success = isCorrect(task.id, input.answer);
    const saved = await store.saveTask({ participant: invite.participant, approach: input.approach, taskId: task.id, position, success, gaveUp: input.answer === null, elapsedMs: input.elapsedMs, clicks: input.clicks, queries: input.queries, corrections: input.corrections, modelCalls: input.modelCalls });
    return json(200, { saved, success });
  } catch (error) {
    console.error("Navigator study request failed", error instanceof Error ? error.message : error);
    return json(503, { error: "The result could not be saved. Try again." });
  }
}
