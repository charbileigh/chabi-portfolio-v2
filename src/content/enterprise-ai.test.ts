import { describe, expect, it } from "vitest";
import { enterpriseAiBuildSteps, enterpriseAiDiagrams, enterpriseAiProcess } from "./enterprise-ai";

describe("Enterprise AI Navigator diagrams", () => {
  it("offers five distinct diagrams, each with a text equivalent", () => {
    expect(enterpriseAiDiagrams).toHaveLength(5);
    expect(new Set(enterpriseAiDiagrams.map(d => d.id)).size).toBe(5);
    expect(new Set(enterpriseAiDiagrams.map(d => d.title)).size).toBe(5);
    for (const diagram of enterpriseAiDiagrams) {
      expect(diagram.nodes).toHaveLength(6);
      expect(diagram.flows.length).toBeGreaterThanOrEqual(5);
    }
  });

  it("keeps the BPMN process and build steps labelled as proposed, without claimed results", () => {
    expect(enterpriseAiProcess.participant).toContain("Proposed");
    expect(enterpriseAiProcess.flows.join(" ")).toContain("Exclusive gateway");
    expect(enterpriseAiBuildSteps).toHaveLength(8);
    const text = JSON.stringify([enterpriseAiDiagrams, enterpriseAiProcess, enterpriseAiBuildSteps]);
    expect(text).not.toMatch(/\d+%|tests? passed/);
  });
});
