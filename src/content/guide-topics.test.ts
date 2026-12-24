import { describe, expect, it } from "vitest";
import { suggestedQuestions } from "./portfolio";
import { recruiterQuestionGroups } from "./guide-topics";

const allQuestions = recruiterQuestionGroups.flatMap((group) => group.questions);

describe("Recruiter question library", () => {
  it("offers 36 unique prompts across six recruiter themes", () => {
    expect(recruiterQuestionGroups.map((group) => group.label)).toEqual([
      "Career & role fit",
      "AI delivery & systems design",
      "Projects & technical evidence",
      "Delivery & problem-solving",
      "Education & research",
      "CV, credentials & contact",
    ]);
    expect(allQuestions).toHaveLength(36);
    expect(new Set(allQuestions).size).toBe(allQuestions.length);
  });

  it("keeps every featured prompt in the question library and within the route limit", () => {
    for (const question of suggestedQuestions) expect(allQuestions).toContain(question);
    for (const question of allQuestions) {
      expect(question.trim()).toBe(question);
      expect(question.length).toBeLessThanOrEqual(600);
    }
  });
});
