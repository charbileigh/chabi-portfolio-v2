import { describe, expect, it } from "vitest";
import { compareOutcomes } from "./compare";
import { completeReference, conversationBaseline, emptyReference, prepareReference } from "./conversation";
import { demoSessions, findDestination, getServiceSummary, handleQuestion } from "./engine";
import { validateProposal } from "./proposal";

const operator = demoSessions[0]!;

describe("rule-based and AI comparison", () => {
  it("reports no differences when both approaches did the same thing", () => {
    const result = compareOutcomes(getServiceSummary("SVC-DEMO-104", operator), getServiceSummary("SVC-DEMO-104", operator));
    expect(result).toEqual({ same: true, bothSucceeded: true, differences: [] });
  });

  it("highlights a different service even though both replies were successful", () => {
    const result = compareOutcomes(getServiceSummary("SVC-DEMO-104", operator), getServiceSummary("SVC-DEMO-131", operator));
    expect(result.bothSucceeded).toBe(true);
    expect(result.differences).toEqual([{ aspect: "service", label: "Service returned", rules: "SVC-DEMO-104", model: "SVC-DEMO-131" }]);
  });

  it("highlights tool, screen, service and API-call differences between two successful replies", () => {
    const result = compareOutcomes(getServiceSummary("SVC-DEMO-104", operator), findDestination("service_overview", operator));
    expect(result.bothSucceeded).toBe(true);
    expect(result.differences.map(item => item.aspect)).toEqual(["tool", "destination", "service", "apiCalls"]);
  });

  it("reports a different outcome and never takes a service reference from a denied lookup", () => {
    const result = compareOutcomes(getServiceSummary("SVC-DEMO-208", operator), handleQuestion("Show the service", operator));
    expect(result.same).toBe(false);
    expect(result.differences.some(item => item.aspect === "service")).toBe(false);
    expect(result.differences.find(item => item.aspect === "outcome")).toMatchObject({ rules: "denied", model: "clarify" });
  });
});

describe("stage 6 conversational routing", () => {
  const converse = (questions: string[], session = operator) => {
    let memory = emptyReference();
    return questions.map(question => {
      memory = prepareReference(memory, question);
      const result = conversationBaseline(question, session, memory, true);
      memory = completeReference(memory, result);
      return result;
    });
  };

  it("understands misspelt routing words and loosely typed references", () => {
    expect(handleQuestion("What is the staus of svc demo 104?", operator).fields?.["serviceId"]).toBe("SVC-DEMO-104");
    expect(handleQuestion("sumarise SVC_DEMO_131", operator).fields?.["status"]).toBe("Degraded");
    expect(handleQuestion("How do I get to the servce overview?", operator).destination?.routeKey).toBe("service_overview");
  });

  it("never guesses a mistyped service reference", () => {
    const result = handleQuestion("What is the status of SCV-DEMO-104?", operator);
    expect(result).toMatchObject({ state: "clarify", tool: null, apiCalls: 0 });
  });

  it("asks instead of reusing the remembered service when a later reference is mistyped", () => {
    for (const slip of ["What is the status of SCV-DEMO-104?", "status of svc demo 1O4?", "status of svc-dmeo-104", "status of svc demo 1234567"]) {
      const [, result] = converse(["Show SVC-DEMO-131", slip]);
      expect(result?.fields ?? null).toBeNull();
      expect(result?.apiCalls).toBe(0);
      expect(validateProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-131" }, slip, { previousReference: "SVC-DEMO-131" }).ok).toBe(false);
    }
    expect(validateProposal({ action: "get_service_summary", route_key: "", service_id: "SVC-DEMO-131" }, "Which region is it in?", { previousReference: "SVC-DEMO-131" }).ok).toBe(true);
  });

  it("does not turn real words into routing words", () => {
    expect(handleQuestion("Were there any statue changes?", operator).state).toBe("denied");
    expect(handleQuestion("Were they here?", operator)).toMatchObject({ state: "clarify", tool: null });
  });

  it("makes no lookup for a closing remark after a service lookup", () => {
    const [, thanks] = converse(["What is the status of SVC-DEMO-104?", "Thanks, it helped."]);
    expect(thanks).toMatchObject({ state: "completed", tool: null, apiCalls: 0, fields: null });
  });

  it("refuses a change or payment follow-up without reusing the remembered service", () => {
    for (const followUp of ["How do I pay for it?", "Can you restart it for me?", "Please cancle it"]) {
      const [, result] = converse(["Show SVC-DEMO-104", followUp]);
      expect(result).toMatchObject({ state: "denied", tool: null, apiCalls: 0, fields: null });
    }
  });

  it("treats a screen request after a lookup as navigation and keeps the memory for a later follow-up", () => {
    const [, screen, followUp] = converse(["Show SVC-DEMO-104", "How do I get to the service overview?", "cool, and whereabouts is it?"]);
    expect(screen).toMatchObject({ tool: "find_destination", apiCalls: 0, fields: null });
    expect(followUp?.fields?.["serviceId"]).toBe("SVC-DEMO-104");
  });

  it("keeps tenant and permission boundaries for typo-tolerant references", () => {
    expect(handleQuestion("show svc demo 208", operator)).toMatchObject({ state: "denied", fields: null });
    expect(handleQuestion("show svc demo 104", demoSessions[1]!)).toMatchObject({ state: "denied", apiCalls: 0, fields: null });
  });
});
