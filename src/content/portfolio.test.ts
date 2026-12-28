import { describe, expect, it } from "vitest";
import { answerQuestion, featuredProjects, findProjects, indexProjects, projectCompetencies, projectCaseStudies } from "./portfolio";
import { publications } from "./recruiter";

describe("Ask me guide", () => {
  it("answers location questions with Johannesburg", () => {
    expect(answerQuestion("Where are you based?")).toContain("Johannesburg");
  });
  it("answers contact questions with the email address", () => {
    expect(answerQuestion("How can I contact you?")).toContain("chabi.seopa@gmail.com");
  });
  it("names Robot Framework for testing tools", () => {
    expect(answerQuestion("Which testing tools do you use?")).toContain("Robot Framework");
  });
  it("falls back to a helpful prompt for unknown questions", () => {
    expect(answerQuestion("favourite pizza topping")).toContain("Try asking");
  });
});

describe("Project discovery", () => {
  it("prioritises delivery and data projects while retaining Bunny Burrow", () => {
    expect([...featuredProjects, ...indexProjects].map((p) => p.name)).toEqual([
      "Petal Trace", "Rose Query", "Petal Cases", "Bunny Burrow",
    ]);
  });
  it("excludes the previous portfolio and unrelated demos from discovery", () => {
    for (const name of ["original edition", "Petal Pause", "Petal Studio", "Pink Margins", "Coming Soon", "Petal Pops", "CSS Bear Art", "Control room"]) {
      expect(findProjects(name, "All")).toEqual([]);
    }
  });
  it("finds projects by name regardless of case or surrounding whitespace", () => {
    expect(findProjects("  BUNNY  ", "All").map((p) => p.name)).toEqual(["Bunny Burrow"]);
  });
  it("searches descriptions and combines search with category", () => {
    expect(findProjects("export CSV", "Testing").map((p) => p.name)).toEqual(["Petal Cases"]);
    expect(findProjects("Bunny", "Testing")).toEqual([]);
  });
  it("returns all projects when the search and category are cleared", () => {
    expect(findProjects("", "All")).toEqual(indexProjects);
  });
  it("returns no results for unmatched input", () => {
    expect(findProjects("nonexistentproject", "All")).toEqual([]);
  });
});

describe("Project case studies", () => {
  it("links the current Bunny Burrow demo and its matching GitHub source", () => {
    const project = indexProjects.find((item) => item.name === "Bunny Burrow");
    expect(project?.links).toEqual([
      { label: "Demo", href: "https://bunnyfocus.fun/" },
      { label: "Code", href: "https://github.com/charbileigh/Bunny-burrow" },
    ]);
  });
  it("no longer lists Pink Loop e2e, and links a case study for Bunny Burrow but not Petal Cases", () => {
    expect([...featuredProjects, ...indexProjects].some((project) => project.name.includes("Pink Loop"))).toBe(false);
    expect(indexProjects.find((project) => project.name === "Bunny Burrow")?.caseStudyPath).toBe("/projects/bunny-burrow");
    expect(indexProjects.find((project) => project.name === "Petal Cases")?.caseStudyPath).toBeUndefined();
  });
  it("gives both featured projects a complete, evidence-led case study", () => {
    const studies = Object.values(projectCaseStudies);
    expect(studies.map((study) => study.projectName)).toEqual(["Petal Trace", "Rose Query", "Bunny Burrow"]);

    for (const project of featuredProjects) {
      const study = studies.find((candidate) => candidate.projectName === project.name);
      if (!study) throw new Error(`Missing case study for ${project.name}`);
      expect(project.caseStudyPath).toMatch(/^\/projects\//);
      expect(study.problem.length).toBeGreaterThan(40);
      expect(study.contribution.length).toBeGreaterThan(40);
      expect(study.outcome.length).toBeGreaterThan(40);
      expect(study.tools.length).toBeGreaterThan(0);
      expect(study.evidence.length).toBeGreaterThan(0);
    }
  });
});

describe("Publications", () => {
  it("lists each publication with a venue, date and working link", () => {
    expect(publications.length).toBeGreaterThan(0);
    for (const p of publications) {
      expect(p.venue.length).toBeGreaterThan(0);
      expect(p.date).toMatch(/\d{4}/);
      expect(p.link.startsWith("https://")).toBe(true);
    }
  });
  it("includes the GenAI Goes to Campus paper on ResearchGate", () => {
    const paper = publications.find((p) => p.title.includes("GenAI Goes to Campus"));
    expect(paper?.link).toContain("researchgate.net/publication/415767050");
  });
  it("answers publication questions from the guide topics", () => {
    expect(answerQuestion("Do you have any publications?")).toContain("GenAI Goes to Campus");
  });

  it("states one primary competency for every project and lists supporting-project languages", () => {
    expect(projectCompetencies.map((item) => item.name)).toEqual(["Enterprise AI Navigator", ...featuredProjects.map((p) => p.name), ...indexProjects.map((p) => p.name)]);
    const competency = (name: string) => projectCompetencies.find((item) => item.name === name)?.competency;
    expect(competency("Enterprise AI Navigator")).toBe("AI engineering and enterprise integration");
    expect(competency("Petal Trace")).toBe("Systems analysis and release decision support");
    expect(competency("Rose Query")).toBe("SQL, data engineering fundamentals and application design");
    expect(indexProjects.find((p) => p.name === "Petal Cases")?.languages).toEqual(["HTML", "CSS", "JavaScript"]);
    expect(indexProjects.find((p) => p.name === "Bunny Burrow")?.languages).toEqual(["TypeScript", "React", "CSS"]);
  });
});
