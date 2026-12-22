import { describe, expect, it } from "vitest";
import { currentRole, featuredProjects, indexProjects, previousRoles, projectCaseStudies } from "@/content/portfolio";
import { education } from "@/content/recruiter";
import { buildPortfolioFacts } from "./portfolio-context";

describe("Recruiter guide grounding", () => {
  it("includes all qualifications and the canonical current and previous roles", () => {
    const facts = buildPortfolioFacts();
    for (const qualification of education) {
      expect(facts).toContain(qualification.title);
      expect(facts).toContain(qualification.status);
    }
    expect(facts).toContain(currentRole.title);
    for (const role of previousRoles) {
      expect(facts).toContain(role.title);
      expect(facts).toContain(role.period);
    }
    expect(facts).not.toContain("Configuration Engineer: QA Analyst");
  });

  it("gives the guide each case study’s actual contribution, evidence and limitations", () => {
    const facts = buildPortfolioFacts();
    for (const study of Object.values(projectCaseStudies)) {
      expect(facts).toContain(study.contribution);
      expect(facts).toContain(study.outcome);
      for (const evidence of study.evidence) expect(facts).toContain(evidence);
    }
    expect(facts).toContain("not proof that the test passed");
    expect(facts).toContain("fictional shop database");
  });

  it("offers evidence links for all five projects, not invented destinations", () => {
    const facts = buildPortfolioFacts();
    for (const project of featuredProjects) {
      expect(facts).toContain(project.code);
      expect(facts).toContain(project.demo);
      expect(facts).toContain(project.caseStudyPath);
    }
    for (const project of indexProjects) {
      for (const link of project.links) expect(facts).toContain(link.href);
    }
  });

  it("distinguishes current system boundaries from proposed improvements", () => {
    const facts = buildPortfolioFacts();
    expect(facts).toContain("no API, shared database or account system");
    expect(facts).toContain("not a network API");
    expect(facts).toContain("not unverified storefront internals");
    expect(facts).toContain("not a continuously running timer");
    expect(facts).toContain("Proposed only, not implemented:");
  });
});