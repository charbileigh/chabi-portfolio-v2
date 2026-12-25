import { describe, expect, it } from "vitest";
import { searchConsoleServices } from "./catalogue";

describe("manual console search", () => {
  it.each(["104", "svc-demo-104", " SVC DEMO 104 ", "svcDemo104"])("finds a reference formatted as %s", query => {
    expect(searchConsoleServices("TENANT-DEMO-A", query).map(item => item.serviceId)).toEqual(["SVC-DEMO-104"]);
  });
  it("combines status and region words with the status filter", () => {
    const matches = searchConsoleServices("TENANT-DEMO-A", "north degraded", "Degraded");
    expect(matches.some(item => item.serviceId === "SVC-DEMO-131")).toBe(true);
    expect(matches.every(item => item.status === "Degraded" && item.region === "Demo region north")).toBe(true);
    expect(searchConsoleServices("TENANT-DEMO-A", "104", "Suspended")).toEqual([]);
  });
  it("never searches other tenants or silently corrects a wrong reference", () => {
    expect(searchConsoleServices("TENANT-DEMO-A", "208")).toEqual([]);
    expect(searchConsoleServices("TENANT-DEMO-A", "SVC-DEMO-140")).toEqual([]);
    expect(searchConsoleServices("TENANT-DEMO-B", "208").map(item => item.serviceId)).toEqual(["SVC-DEMO-208"]);
  });
});