import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";

import { demoSessions, handleQuestion, type Outcome, type Session } from "./engine";
import { questionWithReference } from "./conversation";
import { ANSWER_INSTRUCTIONS, ANSWER_PROMPT_VERSION, ANSWER_SCHEMA, renderAnswer } from "./grounding";
import { executeProposal, PROMPT_VERSION, PROPOSAL_SCHEMA, routerInstructions, type RouterContext } from "./proposal";

export const ROUTER_MODEL = "openai/gpt-6-astra";

const requestSchema = z.object({
  question: z.string().trim().min(1).max(300),
  sessionId: z.string().max(40),
  apiAvailable: z.boolean(),
  previousReference: z.string().regex(/^SVC-DEMO-\d{1,6}$/i).optional(),
});

/** How the final reply text was produced. Only successful service lookups can use model text. */
export type AnswerInfo = {
  source: "model" | "template";
  promptVersion: string;
  /** The model's draft, shown to reviewers only. Null when no draft was requested or returned. */
  draft: string | null;
  check: { ok: boolean; reason: string | null };
};

export type NavigatorReply = {
  router: "model" | "rules-fallback";
  model: string;
  promptVersion: string;
  /** Raw model output, shown to reviewers only. Null when the model did not answer. */
  proposal: string | null;
  validation: { ok: boolean; reason: string | null };
  outcome: Outcome;
  answer: AnswerInfo;
};

const templateAnswer = (reason: string, draft: string | null = null): AnswerInfo =>
  ({ source: "template", promptVersion: ANSWER_PROMPT_VERSION, draft, check: { ok: false, reason } });

async function collectText(stream: AsyncIterable<{ type: string; delta?: unknown }>): Promise<string> {
  let text = "";
  let completed = false;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta" && typeof event.delta === "string") text += event.delta;
    else if (event.type === "response.completed") completed = true;
  }
  if (!completed) throw new Error("Model response did not complete");
  return text;
}

/** Asks the model for one proposed action. It receives the question and, at most, one earlier reference: no session, tenant or record. */
export async function proposeToolCall(question: string, context: RouterContext = {}): Promise<string> {
  return collectText(await streamResponse({
    model: ROUTER_MODEL,
    instructions: routerInstructions(context),
    input: [{ role: "user", content: question }],
    reasoning: { effort: "low" },
    text: { format: { type: "json_schema", name: "navigator_proposal", schema: PROPOSAL_SCHEMA, strict: true } },
  }));
}

/** Asks the model to select a supported answer format. It receives only the question, never the record; code inserts authorised facts. */
export async function draftAnswer(question: string, _fields: Record<string, string>): Promise<string> {
  return collectText(await streamResponse({
    model: ROUTER_MODEL,
    instructions: ANSWER_INSTRUCTIONS,
    input: [{ role: "user", content: JSON.stringify({ question }) }],
    reasoning: { effort: "low" },
    max_output_tokens: 600,
    text: { format: { type: "json_schema", name: "navigator_answer_format", schema: ANSWER_SCHEMA, strict: true } },
  }));
}

/** Replaces the template reply with a validated model-selected format with facts inserted by code. */
export async function groundedAnswer(question: string, outcome: Outcome): Promise<{ outcome: Outcome; answer: AnswerInfo }> {
  if (outcome.state !== "success" || outcome.tool !== "get_service_summary" || !outcome.fields) return { outcome, answer: templateAnswer("fixed template: only successful service lookups use model wording") };
  let draft: string;
  try {
    draft = (await draftAnswer(question, outcome.fields)).trim();
  } catch (error) {
    console.error("Navigator answer writer failed", error instanceof GatewayError ? { code: error.code, status: error.httpStatus, remote: error.remote?.code, ids: error.ids } : error);
    return { outcome, answer: templateAnswer("answer writer unavailable; fixed template used") };
  }
  const rendered = renderAnswer(draft, question, outcome.fields);
  const check = rendered.check;
  if (!check.ok) return { outcome, answer: templateAnswer(`draft rejected: ${check.reason}; fixed template used`, draft.slice(0, 400)) };
  return { outcome: { ...outcome, message: rendered.message ?? outcome.message }, answer: { source: "model", promptVersion: ANSWER_PROMPT_VERSION, draft, check: { ok: true, reason: null } } };
}

/** Full model-stage pipeline. If the model call fails or is filtered, the rule-based router answers instead. */
export async function routeWithModel(question: string, session: Session, options: { apiAvailable: boolean; context?: RouterContext }): Promise<NavigatorReply> {
  let proposal: string;
  try {
    proposal = await proposeToolCall(question, options.context);
  } catch (error) {
    console.error("Navigator model router failed", error instanceof GatewayError ? { code: error.code, status: error.httpStatus, remote: error.remote?.code, ids: error.ids } : error);
    const reason = error instanceof GatewayError && error.remote?.code === "content_filter" ? "model declined the question (content filter); rule-based fallback used" : "model unavailable; rule-based fallback used";
    return { router: "rules-fallback", model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, proposal: null, validation: { ok: false, reason }, outcome: handleQuestion(questionWithReference(question, { resolved: options.context?.previousReference ?? null, needsChoice: false }), session, options), answer: templateAnswer("fixed template: rule-based fallback") };
  }
  const executed = executeProposal(proposal, question, session, options);
  const { validation } = executed;
  const { outcome, answer } = await groundedAnswer(question, executed.outcome);
  return { router: "model", model: ROUTER_MODEL, promptVersion: PROMPT_VERSION, proposal: proposal.slice(0, 400), validation: { ok: validation.ok, reason: validation.ok ? null : validation.reason }, outcome, answer };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** Public demo endpoint: validates input, lets the model propose, then validation, policy and the simulated API decide. */
export async function handleNavigatorRequest(request: Request): Promise<Response> {
  let body: unknown;
  try { body = await request.json(); } catch { return json(400, { error: "Invalid request." }); }
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) return json(400, { error: "Ask a question of up to 300 characters." });
  const { question, sessionId, apiAvailable, previousReference } = parsed.data;
  const session = demoSessions.find(item => item.id === sessionId);
  if (!session) return json(400, { error: "Unknown demo session." });

  return json(200, await routeWithModel(question, session, { apiAvailable, ...(previousReference ? { context: { previousReference: previousReference.toUpperCase() } } : {}) }));
}
