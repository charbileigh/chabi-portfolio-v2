import { completeReference, conversationBaseline, emptyReference, prepareReference } from "@/lib/navigator/conversation";
import { demoExamples, demoSessions, type Outcome } from "@/lib/navigator/engine";

const SERVICE_REPLY = "SVC-DEMO-104 is Active in Demo region north. Last updated 2026-01-15T09:30:00Z. Source: simulated platform API.";

type Step = { label: string; scenario: string; question: string; before: string; after: string; beforeMessage?: string; beforeLookups?: number };

const steps: readonly Step[] = [
  { label: "Look up a service", scenario: "EV-02", question: demoExamples[1].question, before: "Correct: both versions find the permitted service and remember its reference.", after: "The service reference is remembered for genuine follow-up questions." },
  { label: "Ask for a screen", scenario: "EV-01", question: demoExamples[0].question, beforeMessage: SERVICE_REPLY, beforeLookups: 1, before: "Wrong answer: the old routing reused the remembered service because the new question contained ‘status’. It returned a record instead of a screen.", after: "Correct answer: the routing recognises a request for an approved screen before treating it as a service follow-up. No service lookup is needed." },
  { label: "Check a real follow-up", scenario: "Follow-up", question: "Which region is it in?", before: "The remembered service can still answer a genuine follow-up. The mistake was using that memory for the screen question.", after: "The fix preserves useful memory: this question still refers to SVC-DEMO-104. Access is checked again before returning its details." },
  { label: "Ask with a typo", scenario: "Stage 6", question: "How do I get to the servce overview?", beforeMessage: "I can find a platform screen or look up one service by its reference. Which would you like?", beforeLookups: 0, before: "Unhelpful: one missing letter and the phrase ‘get to’ were enough for the earlier routing to miss a request it could have answered.", after: "The routing now tolerates one typing slip in key words and recognises more ways of asking for a screen. A mistyped service reference is still never guessed." },
  { label: "Say thanks", scenario: "Stage 6", question: "Thanks, it helped.", beforeMessage: SERVICE_REPLY, beforeLookups: 1, before: "Wasteful: the word ‘it’ made the earlier routing treat a closing remark as a follow-up, so it repeated the lookup.", after: "A closing remark asks for nothing, so no tool runs and no platform call is made." },
];

export const navigatorWalkthrough = {
  title: "One conversation. Before and after the fixes.",
  intro: "A question about one service should not change the meaning of the next question, and small slips in wording should not derail it. Walk through five turns to see three mistakes and their corrections.",
  evidence: "The left side shows earlier rule-based behaviour: step 2 is reconstructed from the reviewed mistake, and steps 4 and 5 are replies recorded from the previous version before it was changed. The right side runs the current rule-based routing locally. All data is fictional. This is a guided illustration, not a live AI evaluation; it sends no requests and saves no activity log entries.",
  steps,
};

/** Uses the same pure routing and reference helpers as the demo; no network or identity changes. */
export function correctedWalkthrough(): Outcome[] {
  const operator = demoSessions.find(session => session.id === "a-operator");
  if (!operator) throw new Error("Walkthrough operator fixture is missing");
  let reference = emptyReference();
  return navigatorWalkthrough.steps.map(step => {
    reference = prepareReference(reference, step.question);
    const result = conversationBaseline(step.question, operator, reference, true);
    reference = completeReference(reference, result);
    return result;
  });
}
