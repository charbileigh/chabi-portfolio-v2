import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";

import { demoSessions, handleQuestion, type Outcome, type Session } from "./engine";
import { executeProposal, PROMPT_VERSION, PROPOSAL_SCHEMA, ROUTER_INSTRUCTIONS } from "./proposal";

export const ROUTER_MODEL = "openai/gpt-6-astra";

const requestSchema = z.object({
  question: z.string().trim().min(1).max(300),
  sessionId: z.string().max(40),
  apiAvailable: z.boolean(),
});

export type NavigatorReply = {
  router: "model" | "rules-fallback";
  model: string;
  promptVersion: string;
  /** Raw model output, shown to reviewers only. Null when the model did not answer. */
  proposal: string | null;
  validation: { ok: boolean; reason: string | null };
  outcome: Outcome;
};

/** Asks the model for one proposed action. It receives the question only: no session, tenant or record. */
export async function proposeToolCall(question: string): Promise<string> {
  const stream = await streamResponse({
    model: ROUTER_MODEL,
    instructions: ROUTER_INSTRUCTIONS,
    input: [{ role: "user", content: question }],
    reasoning: { effort: "low" },
    text: { format: { type: "json_schema", name: "navigator_proposal", schema: PROPOSAL_SCHEMA, strict: true } },
  });
  let text = "";
  let completed = false;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    else if (event.type === "response.completed") completed = true;
  }
  if (!completed) throw new Error("Model response did not complete");
  return text;
}

/** Full model-stage pipeline. If the model call fails or is filtered, the rule-based router answers instead. */
export async function routeWithModel(question: string, session: Session, options: { apiAvailable: boolean }): Promise<NavigatorReply> {
  let proposal: string;
  try {
    proposal = await proposeToolCall(question);
  } catch (error) {
    console.error("Navigator model router failed", error instanceof GatewayError ? { code: error.code, status: error.httpStatus, remote: error.remote?.code, ids: error.ids } : error);
    const reason = error instanceof GatewayError && error.remote?.code === "content_filter" ? "model declined the question (content filter); rule-based fallback used" : "model unavailable; rule-based fallback used";
    return { router: "rules-fallback", model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, proposal: null, validation: { ok: false, reason }, outcome: handleQuestion(question, session, options) };
  }
  const { validation, outcome } = executeProposal(proposal, question, session, options);
  return { router: "model", model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, proposal: proposal.slice(0, 400), validation: { ok: validation.ok, reason: validation.ok ? null : validation.reason }, outcome };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** Public demo endpoint: validates input, lets the model propose, then validation, policy and the simulated API decide. */
export async function handleNavigatorRequest(request: Request): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request." }); }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return json(400, { error: "Ask a question of up to 300 characters." });
  const { question, sessionId, apiAvailable } = parsed.data;
  const session = demoSessions.find(item => item.id === sessionId);
  if (!session) return json(400, { error: "Unknown demo session." });

  return json(200, await routeWithModel(question, session, { apiAvailable }));
}
