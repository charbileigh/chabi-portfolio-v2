import { describe, expect, it } from "vitest";
import { completeReference, conversationBaseline, emptyReference, prepareReference } from "./conversation";
import { demoSessions, handleQuestion } from "./engine";
import { executeProposal } from "./proposal";
const operator = demoSessions[0]!;
const screens = ["Which screen shows the status of a service?", "Where do I check the status of a service?", "Were can I see the servise overveiw?", "I need a hand finding the user guides."];
describe("Stage 6.1 screen priority and suspended memory", () => {
  it.each(screens)("returns the approved screen without a lookup: %s", question => {
    const memory = { resolved: "SVC-DEMO-104", needsChoice: false };
    const expected = question.includes("guides") ? "help_centre" : "service_overview";
    for (const result of [conversationBaseline(question, operator, memory, true), executeProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-104" }, question, operator, { context: { previousReference: memory.resolved } }).outcome]) {
      expect(result).toMatchObject({ state: "success", tool: "find_destination", apiCalls: 0, fields: null, destination: { routeKey: expected } });
      expect(result.message).toContain(expected === "help_centre" ? "Help centre" : "Service overview");
    }
  });
  it.each(["SCV-DEMO-131", "SVC-DEMO-", "svc demo 1O4", "SVC-DEMO-104 and SCV-DEMO-131", "SVC-DEMO-104 and SVC-DEMO-131"])("requires a new explicit choice after %s, even across a screen interruption", reference => {
    let memory = emptyReference();
    const questions = ["Show SVC-DEMO-104", `Show ${reference}`, "Where are the user guides?", "Which region is it in?", "I mean SVC-DEMO-131", "Which region is it in?"];
    const results = questions.map(question => { memory = prepareReference(memory, question); const result = conversationBaseline(question, operator, memory, true); memory = completeReference(memory, result); return result; });
    expect(results[1]).toMatchObject({ state: "clarify", tool: null, apiCalls: 0, fields: null });
    expect(results[2]?.destination?.routeKey).toBe("help_centre");
    expect(results[3]).toMatchObject({ state: "clarify", tool: null, apiCalls: 0, fields: null });
    expect(results[3]?.message).toContain("Choose one service reference");
    expect(results[5]?.fields?.["serviceId"]).toBe("SVC-DEMO-131");
    expect(results[5]?.apiCalls).toBe(1);
  });
});
it("rejects a direct proposal when a valid reference is mixed with an unresolved one", () => {
  const reply = executeProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-104" }, "Show SVC-DEMO-104 and SCV-DEMO-131", operator);
  expect(reply.outcome).toMatchObject({ state: "clarify", tool: null, apiCalls: 0, fields: null });
});

describe("a question that names a service asks for its record, not a screen", () => {
  it.each(["Check the service status for SVC-DEMO-104.", "check service status of svc demo 104", "View service status SVC-DEMO-104", "Open the service overview for SVC-DEMO-104"])("looks the service up in both assistants: %s", question => {
    for (const result of [handleQuestion(question, operator), conversationBaseline(question, operator, emptyReference(), true), executeProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-104" }, question, operator).outcome]) {
      expect(result).toMatchObject({ state: "success", tool: "get_service_summary", apiCalls: 1, destination: null, fields: { serviceId: "SVC-DEMO-104", status: "Active" } });
      expect(result.message).not.toContain("Service overview");
    }
  });
  it("asks which service is meant when the reference is mistyped, instead of pointing to a screen", () => {
    expect(handleQuestion("Check the service status for SCV-DEMO-104.", operator)).toMatchObject({ state: "clarify", tool: null, apiCalls: 0, destination: null });
  });
  it.each(["Which screen shows service status for SVC-DEMO-104?", "Where can I view service status?", "Check service status"])("still returns the screen when a screen is asked for: %s", question => {
    expect(handleQuestion(question, operator)).toMatchObject({ tool: "find_destination", apiCalls: 0, fields: null, destination: { routeKey: "service_overview" } });
  });
});
