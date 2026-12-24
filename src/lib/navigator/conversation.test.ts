import { describe, expect, it } from "vitest";
import { completeReference, conversationBaseline, emptyReference, prepareReference } from "./conversation";
import { demoSessions } from "./engine";
import { executeProposal } from "./proposal";

const operator = demoSessions[0]!;
describe("Review: full question sequences with shared routing memory", () => {
  function sequence(questions: string[], session = operator) {
    let memory = emptyReference();
    return questions.map(text => {
      memory = prepareReference(memory, text);
      const result = conversationBaseline(text, session, memory, true);
      memory = completeReference(memory, result);
      return { result, memory };
    });
  }
  it("resolves one authorised service and rechecks permission for a region follow-up", () => {
    const turns = sequence(["Show SVC-DEMO-104", "And which region is it in?"]);
    expect(turns[1]?.result.fields?.["serviceId"]).toBe("SVC-DEMO-104");
    expect(turns[1]?.result.fields?.["region"]).toBe("Demo region north");
    expect(turns[1]?.result.apiCalls).toBe(1);
  });
  it.each([
    ["Compare SVC-DEMO-104 and SVC-DEMO-131", "Which region is it in?"],
    ["Show SVC-DEMO-104", "Compare SVC-DEMO-104 and SVC-DEMO-131", "Which one is active?"],
  ])("a pair requires a choice and never reuses an older reference: %s", (...questions) => {
    const last = sequence(questions).at(-1);
    expect(last?.result.state).toBe("clarify"); expect(last?.result.apiCalls).toBe(0); expect(last?.memory.resolved).toBeNull();
  });
  it("an explicit choice resumes the lookup and then enables follow-ups", () => {
    const turns = sequence(["Compare SVC-DEMO-104 and SVC-DEMO-131", "Which region?", "I mean SVC-DEMO-131", "Which region?"]);
    expect(turns[2]?.result.fields?.["serviceId"]).toBe("SVC-DEMO-131");
    expect(turns[3]?.result.fields?.["serviceId"]).toBe("SVC-DEMO-131");
  });
  it.each(demoSessions.slice(1))("restricted session $id cannot resolve or remember a forbidden service", session => {
    const turns = sequence(["Show SVC-DEMO-104", "Which region?"], session);
    expect(turns[0]?.result.state).toBe("denied"); expect(turns[1]?.result.apiCalls).toBe(0); expect(turns[0]?.memory.resolved).toBeNull();
  });
  it("rules read the exact timestamp and disclose a missing timestamp", () => {
    const known = sequence(["When was SVC-DEMO-104 last updated?"])[0]?.result;
    expect(known?.state).toBe("success"); expect(known?.message).toContain("2026-01-15T09:30:00Z");
    const missing = sequence(["When was SVC-DEMO-131 last updated?"])[0]?.result;
    expect(missing?.state).toBe("success"); expect(missing?.message).toContain("may not be current");
  });
  it("code blocks status changes even if the model proposes a lookup", () => {
    const text = "Update SVC-DEMO-104 to Active";
    expect(sequence([text])[0]?.result.apiCalls).toBe(0);
    expect(executeProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-104" }, text, operator).outcome.apiCalls).toBe(0);
  });
  it("a platform timeout says retrieval failed, not that the service is down", () => {
    const result = conversationBaseline("Show SVC-DEMO-104", operator, emptyReference(), false);
    expect(result.state).toBe("failure"); expect(result.message).toContain("says nothing about the service itself"); expect(result.fields).toBeNull();
  });
});

it.each(["What is the last update of SVC-DEMO-104?", "Show the update time for SVC-DEMO-104"])("allows timestamp noun phrases: %s", text => { const reply = conversationBaseline(text, operator, emptyReference(), true); expect(reply.state).toBe("success"); expect(reply.message).toContain("2026-01-15T09:30:00Z"); });
