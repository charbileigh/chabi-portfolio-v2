import { describe, expect, it } from "vitest";
import { currentRole, featuredProjects, indexProjects, previousRoles, projectCaseStudies } from "@/content/portfolio";
import { education } from "@/content/recruiter";
import { buildInstructions, buildPortfolioFacts } from "./portfolio-context";
import { enterpriseAiStudy } from "@/content/enterprise-ai";

describe("Recruiter guide grounding", () => {
  it("excludes removed anonymised work examples while retaining roles and projects", () => {
    const facts = buildPortfolioFacts();
    for (const removed of ["Anonymised case studies:", "From a request to a workflow", "Tracing a production issue", "Checking a release"]) {
      expect(facts).not.toContain(removed);
    }
    expect(facts).toContain(currentRole.summary);
    expect(facts).toContain(projectCaseStudies.roseQuery.headline);
    expect(facts).toContain(enterpriseAiStudy.path);
    expect(buildInstructions()).toContain("Do not reconstruct removed anonymised work examples");
  });
  it("keeps the independent AI scenario separate from work and executed evaluation", () => {
    const facts = buildPortfolioFacts();
    expect(facts).toContain(enterpriseAiStudy.path);
    expect(facts).toContain(enterpriseAiStudy.evidence);
    expect(facts).toContain("Do not describe this scenario as Chabi’s work experience");
    for (const scenario of enterpriseAiStudy.evaluation) {
      expect(facts).toContain(`Evaluation scenario ${scenario.id} — run only on the fictional demo test set:`);
    }
  });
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