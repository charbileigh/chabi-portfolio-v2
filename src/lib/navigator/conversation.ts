import { handleQuestion, type Outcome, type Session } from "./engine";

/** Routing state is deliberately separate from visible conversation history. */
export type ReferenceState = { resolved: string | null; needsChoice: boolean };
export const emptyReference = (): ReferenceState => ({ resolved: null, needsChoice: false });
export const serviceReferences = (text: string) => [...new Set((text.match(/SVC-DEMO-\d+/gi) ?? []).map(id => id.toUpperCase()))];
export const isServiceFollowUp = (text: string) => /\b(region|status|active|degraded|updated|summary|summarise|summarize)\b|\b(that|this) (one|service)\b|\b(it|its)\b/i.test(text);

export function prepareReference(state: ReferenceState, text: string): ReferenceState {
  const ids = serviceReferences(text);
  if (ids.length > 1) return { resolved: null, needsChoice: true };
  if (ids.length === 1) return emptyReference();
  return state;
}
export function completeReference(state: ReferenceState, result: Outcome): ReferenceState {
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
