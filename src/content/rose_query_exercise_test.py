"""Run: python3 -m unittest discover -s src/content -p '*_test.py' -v"""
import importlib.util
import json
from pathlib import Path
import sys
import unittest

ROOT = Path(__file__).parent
spec = importlib.util.spec_from_file_location("rose_query_exercise", ROOT / "rose-query-exercise.py")
exercise = importlib.util.module_from_spec(spec)
sys.modules[spec.name] = exercise
spec.loader.exec_module(exercise)
FIXTURES = json.loads((ROOT / "rose-query-exercise-fixtures.json").read_text())
CHALLENGES = {
    item["id"]: exercise.Challenge(item["sql"], item["ordered"], item["feedback"], item["clues"])
    for item in FIXTURES["challenges"]
}

class DocumentedSqlExamples(unittest.TestCase):
    pass

# Each documented SQL attempt is its own named test, not one aggregate claim.
for attempt in FIXTURES["attempts"]:
    def check(self, case=attempt):
        checker = exercise.AnswerChecker(FIXTURES["seed_sql"])
        self.assertEqual(checker.check(CHALLENGES[case["challenge"]], case["sql"]), case["expected"])
    setattr(DocumentedSqlExamples, "test_" + attempt["id"].replace("-", "_"), check)

class DesignSafeguards(unittest.TestCase):
    def setUp(self):
        self.checker = exercise.AnswerChecker(FIXTURES["seed_sql"])
        self.challenge = CHALLENGES["01"]

    def test_writes_are_rejected_and_retry_is_isolated(self):
        self.assertEqual(self.checker.check(self.challenge, "DELETE FROM products"), "sql_error")
        self.assertEqual(self.checker.check(self.challenge, self.challenge.reference_sql), "match")

    def test_multiple_statements_are_rejected(self):
        self.assertEqual(self.checker.check(self.challenge, "SELECT 1; SELECT 2;"), "sql_error")

    def test_duplicate_rows_are_not_discarded(self):
        self.assertEqual(self.checker.compare((1, [(1,), (1,)]), (1, [(1,), (2,)]), False), "values")

    def test_column_count_is_checked_but_aliases_are_ignored(self):
        self.assertEqual(self.checker.compare((2, [(1, 2)]), (1, [(1,)]), False), "columns")
        sql = self.challenge.reference_sql.replace("SELECT name, price", "SELECT name AS item, price AS cost")
        self.assertEqual(self.checker.check(self.challenge, sql), "match")

    def test_expensive_queries_are_interrupted(self):
        sql = "WITH RECURSIVE n(x) AS (SELECT 1 UNION ALL SELECT x+1 FROM n) SELECT sum(x) FROM n"
        self.assertEqual(self.checker.check(self.challenge, sql), "sql_error")

    def test_feedback_clues_and_retry_state(self):
        tutor = exercise.RoseTutor(self.challenge, self.checker)
        self.assertEqual(tutor.another_clue(), "Submit a query before requesting another clue.")
        self.assertEqual(tutor.submit(FIXTURES["attempts"][0]["sql"]), self.challenge.feedback["too_many"])
        self.assertEqual(tutor.another_clue(), self.challenge.clues["too_many"])
        self.assertEqual(tutor.submit(self.challenge.reference_sql), "Your answer matches the sample results.")
        self.assertEqual(tutor.last_outcome, "match")
        self.assertEqual(tutor.another_clue(), "Your answer matches; try another challenge.")

if __name__ == "__main__":
    unittest.main()
