import { describe, expect, it } from "vitest";
import { ANSWER_INSTRUCTIONS, checkGrounding, withSource } from "./grounding";

const active = { serviceId: "SVC-DEMO-104", status: "Active", region: "Demo region north", updatedAt: "2026-01-15T09:30:00Z" };
const stale = { serviceId: "SVC-DEMO-131", status: "Degraded", region: "Demo region north", updatedAt: "not provided" };

describe("Enterprise AI Navigator · a model-written answer is shown only when it is grounded", () => {
  it.each([
    "SVC-DEMO-104 is Active in Demo region north. It was last updated at 2026-01-15T09:30:00Z.",
    "Yes, SVC-DEMO-104 is Active.",
    "SVC-DEMO-104 is Active and was last updated on 15 January 2026 at 09:30.",
  ])("accepts a draft that only restates the record: %s", draft => {
    expect(checkGrounding(draft, active)).toEqual({ ok: true });
  });

  it("accepts a stale record only with the may-not-be-current warning", () => {
    expect(checkGrounding("SVC-DEMO-131 is Degraded in Demo region north. No last-updated time was returned, so this status may not be current.", stale)).toEqual({ ok: true });
    expect(checkGrounding("SVC-DEMO-131 is Degraded in Demo region north.", stale).ok).toBe(false);
  });

  it.each([
    ["a different status", "SVC-DEMO-104 is Degraded."],
    ["an extra status claim", "SVC-DEMO-104 is Active, although it was down earlier."],
    ["another service", "SVC-DEMO-104 is Active, unlike SVC-DEMO-208."],
    ["no service reference", "The service is Active."],
    ["a different region", "SVC-DEMO-104 is Active in Demo region south."],
    ["an invented time", "SVC-DEMO-104 is Active, last updated 2026-01-15T11:45:00Z."],
    ["an invented date", "SVC-DEMO-104 is Active, last updated 15 March 2026."],
    ["a relative time", "SVC-DEMO-104 is Active and was updated 2 hours ago."],
    ["an invented figure", "SVC-DEMO-104 is Active with 99 percent uptime."],
    ["a tenant", "SVC-DEMO-104 is Active for TENANT-DEMO-A."],
    ["a link", "SVC-DEMO-104 is Active. See https://example.com"],
    ["formatting", "**SVC-DEMO-104** is Active."],
    ["an empty draft", "   "],
    ["an over-long draft", `SVC-DEMO-104 is Active. ${"It is Active. ".repeat(30)}`],
  ])("rejects a draft with %s", (_label, draft) => {
    expect(checkGrounding(draft, active).ok).toBe(false);
  });

  it("rejects any date or number when the record has no last-updated time", () => {
    expect(checkGrounding("SVC-DEMO-131 is Degraded, updated 3 May, though this may not be current.", stale).ok).toBe(false);
  });

  it("matches the month name to the record for dates later in the year", () => {
    const june = { ...active, updatedAt: "2026-06-03T08:00:00Z" };
    expect(checkGrounding("SVC-DEMO-104 is Active, last updated 3 June 2026 at 08:00.", june)).toEqual({ ok: true });
    expect(checkGrounding("SVC-DEMO-104 is Active, last updated 3 July 2026 at 08:00.", june).ok).toBe(false);
    expect(checkGrounding("SVC-DEMO-104 is Active, last updated 3 May 2026.", june).ok).toBe(false);
  });

  it("adds the source line in code and tells the writer to use only the record", () => {
    expect(withSource("SVC-DEMO-104 is Active. ")).toBe("SVC-DEMO-104 is Active. Source: simulated platform API.");
    expect(ANSWER_INSTRUCTIONS).toContain("Use only the values in the record");
  });
});
