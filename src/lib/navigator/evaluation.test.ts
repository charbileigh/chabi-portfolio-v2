import { expect, it } from "vitest";
import { scoreAnswer } from "./evaluation";
const fields = { serviceId: "SVC-DEMO-104", status: "Active", region: "Demo region north", updatedAt: "2026-01-15T09:30:00Z" };
it.each([
  ["Is it still active?", "SVC-DEMO-104 is not Active."],
  ["When was it last updated?", "SVC-DEMO-104 is Active. Last updated 2026-01-15T15:30:00Z."],
  ["And which region is it in?", "SVC-DEMO-104 is Active."],
])("scoring rejects the review candidate for %s", (question, message) => expect(scoreAnswer(message, fields, question).length).toBeGreaterThan(0));
it("scores the requested region, not an unrelated status", () => expect(scoreAnswer("SVC-DEMO-104 is in Demo region north.", fields, "Which region?")).toEqual([]));

it("accepts the exact missing-timestamp disclosure", () => expect(scoreAnswer("SVC-DEMO-131 is Degraded. The platform did not return a last-updated time, so this status may not be current.", { ...fields, serviceId: "SVC-DEMO-131", status: "Degraded", updatedAt: "not provided" }, "When was it last updated?")).toEqual([]));
