import { describe, expect, it } from "vitest";
import { answerQuestion, findProjects, indexProjects } from "./portfolio";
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
});
