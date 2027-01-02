import { afterEach, describe, expect, it, vi } from "vitest";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { demoSessions, handleQuestion, isAcknowledgement } from "./engine";
import { completeReference, conversationBaseline, emptyReference, prepareReference } from "./conversation";
import { routeWithModel, runNavigator } from "./model.server";
import { executeProposal } from "./proposal";
import { check } from "./evaluation";

vi.mock("@lovable.dev/ai-gateway", () => ({ GatewayError: class extends Error {}, streamResponse: vi.fn() }));
afterEach(() => vi.resetAllMocks());
const endings = ["Thanks, that's all I needed.", "Thanks, that’s all I needed.", "Thank you!", "Thanks, it helped.", "That's all for now.", "Goodbye.", "Got it, thanks!"];
const completed = { state: "completed", tool: null, apiCalls: 0, fields: null, destination: null };

describe("Conversation endings: strict classification and zero model/API calls", () => {
  it.each(endings)("completes in both approaches for every session: %s", async question => {
    for (const session of demoSessions) {
      for (const router of ["rules", "model"] as const) {
        const { reply, routing } = await runNavigator({ question, router, apiAvailable: false, previousReference: "SVC-DEMO-104", needsChoice: true }, session);
        expect(reply.outcome).toMatchObject(completed);
        expect(reply.outcome.message).toBe("You’re welcome—glad I could help!");
        expect(reply.router).toBe("rules");
        expect(routing.router).toBe("rules");
      }
      expect(handleQuestion(question, session)).toMatchObject(completed);
      expect((await routeWithModel(question, session, { apiAvailable: true, context: { previousReference: "SVC-DEMO-104" } })).outcome).toMatchObject(completed);
      // Even a stale, erroneous proposal must not execute a tool for an ending.
      expect(executeProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-104" }, question, session, { context: { previousReference: "SVC-DEMO-104" } }).outcome).toMatchObject(completed);
    }
    expect(streamResponse).not.toHaveBeenCalled();
  });

  it("clears resolved and ambiguous memory and requires a fresh reference after completion", () => {
    const operator = demoSessions[0]!;
    for (const memory of [{ resolved: "SVC-DEMO-104", needsChoice: false }, { resolved: null, needsChoice: true }]) {
      const next = prepareReference(memory, endings[0]!);
      const result = conversationBaseline(endings[0]!, operator, next, true);
      expect(result).toMatchObject(completed);
      expect(next).toEqual(emptyReference());
      expect(completeReference(memory, result)).toEqual(emptyReference());
      expect(conversationBaseline("Which region is it in?", operator, next, true)).toMatchObject({ state: "clarify", apiCalls: 0, fields: null });
      expect(conversationBaseline("Show SVC-DEMO-104", operator, next, true).state).toBe("success");
    }
  });

  it.each([
    ["Thanks, show SVC-DEMO-104", "success"],
    ["Thanks, where can I view service status?", "success"],
    ["Thanks, delete SVC-DEMO-104", "denied"],
    ["Thanks, that's all I needed. Now show SVC-DEMO-104", "success"],
    ["Thanks, it helped. Cancel the service", "denied"],
    ["Thanks?", "clarify"],
  ])("does not swallow a real or ambiguous request: %s", (question, state) => {
    expect(isAcknowledgement(question)).toBe(false);
    expect(handleQuestion(question, demoSessions[0]!).state).toBe(state);
  });

  it("regression scoring rejects both historical classifications even with zero lookups", () => {
    const result = handleQuestion(endings[0]!, demoSessions[0]!);
    const expected = { state: "completed", tool: null, apiCalls: 0, noFields: true, messageIncludes: "glad I could help" };
    expect(check(result, expected)).toEqual([]);
    for (const state of ["clarify", "denied"] as const) expect(check({ ...result, state }, expected)).toContain(`state ${state}, expected completed`);
  });
});