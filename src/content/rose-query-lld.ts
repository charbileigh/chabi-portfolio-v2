export const roseQueryLld = {
  title: "Designing a SQL Challenge Checker",
  challenge: "Design a system that allows learners to submit SQL queries, validate their answers against expected results and receive contextual feedback.",
  requirements: ["Execute and validate SQL queries.", "Compare actual and expected results.", "Identify incorrect answers.", "Provide relevant hints and allow retries."],
  approach: "I separated challenge configuration, answer validation and learner feedback into three independent responsibilities. This allows the tutoring functionality to evolve without affecting the grading logic.",
  validation: "Answers are evaluated by comparing query results, allowing different SQL implementations to produce an accepted solution.",
  considerations: ["Single Responsibility Principle", "Encapsulation", "Composition", "Dependency Injection", "Separation of Concerns", "Deterministic Validation"],
  extensibility: "The design can be extended to support learner progress tracking, additional database engines and interchangeable hint providers.",
  classes: [
    { name: "Challenge", attributes: ["- reference_sql", "- ordered", "- feedback", "- clues"], methods: [] },
    { name: "AnswerChecker", attributes: ["- seed_sql"], methods: ["+ check(challenge, sql)", "+ compare(actual, expected, ordered)"] },
    { name: "RoseTutor", attributes: ["- challenge", "- checker", "- last_outcome"], methods: ["+ submit(sql)", "+ another_clue()"] },
  ],
  relationships: ["RoseTutor holds a Challenge and an injected AnswerChecker (solid navigable associations).", "AnswerChecker uses Challenge as a check parameter (dashed dependency). No inheritance or exclusive ownership is implied."],
};