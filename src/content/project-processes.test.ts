import { describe, expect, it } from "vitest";
import { projectProcesses } from "./project-processes";
import { projectCaseStudies } from "./portfolio";
import { buildPortfolioFacts } from "@/lib/ai/portfolio-context";

describe("Case-study process and proposed AI grounding", () => {
  it("covers every case study and excludes Petal Cases", () => {
    expect(Object.keys(projectProcesses).sort()).toEqual(Object.values(projectCaseStudies).map((study) => study.projectName).sort());
    expect(projectProcesses["Petal Cases"]).toBeUndefined();
  });

  it("keeps proposed AI extensions explicitly separate in the guide facts", () => {
    const facts = buildPortfolioFacts();
    for (const process of Object.values(projectProcesses)) {
      expect(facts).toContain(`Proposed AI extension — not implemented or measured: ${process.ai.opportunity}`);
      expect(facts).toContain(`Proposed safeguards: ${process.ai.safeguards}`);
      expect(facts).toContain(`Proposed evaluation: ${process.ai.evaluation}`);
      for (const flow of process.flows) expect(facts).toContain(flow);
    }
  });

  it("includes Rose Query’s current optional tutor separately from proposed improvements", () => {
    const process = projectProcesses["Rose Query"];
    if (!process?.ai.current) throw new Error("Missing current Rose Tutor evidence");
    const facts = buildPortfolioFacts();
    expect(facts).toContain(`Current optional AI implementation: ${process.ai.current}`);
    expect(facts).toContain(`Proposed AI extension — not implemented or measured: ${process.ai.opportunity}`);
    expect(process.flows.join(" ")).toContain("neither resets the editable database");
    expect(projectCaseStudies.roseQuery.outcome).toContain("not correctness on every dataset");
  });
});