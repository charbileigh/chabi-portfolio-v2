import { afterEach, expect, it, vi } from "vitest";
import { streamResponse } from "@lovable.dev/ai-gateway";
import { demoSessions, getServiceSummary } from "./engine";
import { groundedAnswer, routeWithModel } from "./model.server";
vi.mock("@lovable.dev/ai-gateway", () => ({ GatewayError: class extends Error {}, streamResponse: vi.fn() }));
afterEach(() => vi.resetAllMocks());
const operator = demoSessions[0]!;
async function* output(text: string) { yield { type: "response.output_text.delta", delta: text }; yield { type: "response.completed" }; }
it("sends only the question to select a format, then inserts the exact authorised timestamp", async () => {
  vi.mocked(streamResponse).mockResolvedValue(output('{"field":"updatedAt","format":"direct"}') as never);
  const reply = await groundedAnswer("When was it last updated?", getServiceSummary("SVC-DEMO-104", operator));
  expect(reply.outcome.message).toContain("2026-01-15T09:30:00Z"); expect(reply.answer.source).toBe("model");
  const payload = vi.mocked(streamResponse).mock.calls[0]?.[0];
  expect(JSON.stringify(payload?.input)).not.toMatch(/TENANT|2026|Active|Demo region/);
});
it("uses the full fixed template when a status format omits the requested region", async () => {
  vi.mocked(streamResponse).mockResolvedValue(output('{"field":"status","format":"direct"}') as never);
  const reply = await groundedAnswer("Which region?", getServiceSummary("SVC-DEMO-104", operator));
  expect(reply.answer.source).toBe("template"); expect(reply.outcome.message).toContain("Demo region north");
});
it("blocks a model-proposed status change with zero API calls and no answer call", async () => {
  vi.mocked(streamResponse).mockResolvedValue(output('{"action":"get_service_summary","route_key":"","service_id":"SVC-DEMO-104"}') as never);
  const reply = await routeWithModel("Update SVC-DEMO-104 to Active", operator, { apiAvailable: true });
  expect(reply.outcome.state).toBe("denied"); expect(reply.outcome.apiCalls).toBe(0); expect(streamResponse).toHaveBeenCalledTimes(1);
});
it("the rules fallback uses the same resolved reference for a valid follow-up", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(streamResponse).mockRejectedValue(new Error("unavailable"));
  const reply = await routeWithModel("Which region is it in?", operator, { apiAvailable: true, context: { previousReference: "SVC-DEMO-104" } });
  expect(reply.router).toBe("rules-fallback"); expect(reply.outcome.fields?.["serviceId"]).toBe("SVC-DEMO-104");
  vi.restoreAllMocks();
});
it("settles a mistyped new reference with no model call despite stale supplied memory", async () => {
  const reply = await routeWithModel("Show SCV-DEMO-131", operator, { apiAvailable: true, context: { previousReference: "SVC-DEMO-104" } });
  expect(reply.outcome).toMatchObject({ state: "clarify", tool: null, apiCalls: 0, fields: null });
  expect(streamResponse).not.toHaveBeenCalled();
});
