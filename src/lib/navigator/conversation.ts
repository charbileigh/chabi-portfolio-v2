import { canonicalReferences, handleQuestion, hasUnresolvedReference, isAcknowledgement, isOutOfScope, normaliseWording, requestedDestination, type Outcome, type Session } from "./engine";

/** Routing state is deliberately separate from visible conversation history. */
export type ReferenceState = { resolved: string | null; needsChoice: boolean };
export const emptyReference = (): ReferenceState => ({ resolved: null, needsChoice: false });
export const serviceReferences = (text: string) => [...new Set((canonicalReferences(text).match(/SVC-DEMO-\d+/gi) ?? []).map(id => id.toUpperCase()))];
/** A question that asks for an approved screen, a change, or nothing at all is a new request, even when it uses words such as "status" or "it". */
export function isServiceFollowUp(question: string): boolean {
  if (requestedDestination(question) || isAcknowledgement(question) || isOutOfScope(question) || hasUnresolvedReference(question)) return false;
  return /\b(region|status|state|active|degraded|updated|last update|update time|summary|summarise|summarize|details|located|location|whereabouts)\b|\b(that|this|the same) (one|service)\b|\b(it|its|it's|it’s)\b/i.test(normaliseWording(question));
}

export function prepareReference(state: ReferenceState, text: string): ReferenceState {
  if (isAcknowledgement(text)) return emptyReference();
  const ids = serviceReferences(text);
  if (hasUnresolvedReference(text)) return { resolved: null, needsChoice: true };
  if (ids.length > 1) return { resolved: null, needsChoice: true };
  if (ids.length === 1) return emptyReference();
  return state;
}
export function completeReference(state: ReferenceState, result: Outcome): ReferenceState {
  if (result.state === "completed") return emptyReference();
  const id = result.state === "success" && result.tool === "get_service_summary" ? result.fields?.["serviceId"] : undefined;
  return id ? { resolved: id, needsChoice: false } : state;
}
export function questionWithReference(text: string, state: ReferenceState): string {
  return !serviceReferences(text).length && state.resolved && isServiceFollowUp(text) ? `${text} ${state.resolved}` : text;
}
export function conversationBaseline(text: string, session: Session, state: ReferenceState, apiAvailable: boolean): Outcome {
  if (state.needsChoice && !serviceReferences(text).length && isServiceFollowUp(text)) return { state: "clarify", message: "Which service do you mean? Choose one service reference before I look it up.", tool: null, policy: "service choice pending; no lookup made", apiCalls: 0, fields: null, destination: null };
  return handleQuestion(questionWithReference(text, state), session, { apiAvailable });
}
