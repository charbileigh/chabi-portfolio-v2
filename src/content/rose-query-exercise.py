"""New Python design exercise based on Rose Query's browser checker.

Uses Python's standard library only. Result equivalence on the sample data
is not a proof that two queries are equivalent on every possible dataset.
"""

from collections import Counter
from dataclasses import dataclass
from contextlib import closing
import sqlite3


@dataclass(frozen=True)
class Challenge:
    reference_sql: str
    ordered: bool
    feedback: dict[str, str]
    clues: dict[str, str]


class AnswerChecker:
    def __init__(self, seed_sql: str):
        self.seed_sql = seed_sql

    def check(self, challenge: Challenge, sql: str) -> str:
        # A new database per submission isolates retries and learner edits.
        with closing(sqlite3.connect(":memory:")) as db:
            db.executescript(self.seed_sql)
            db.execute("PRAGMA query_only = ON")
            expected = self._read(db, challenge.reference_sql)
            allowed = {sqlite3.SQLITE_SELECT, sqlite3.SQLITE_READ,
                       sqlite3.SQLITE_FUNCTION, sqlite3.SQLITE_RECURSIVE}
            db.set_authorizer(lambda action, *_: sqlite3.SQLITE_OK
                              if action in allowed else sqlite3.SQLITE_DENY)
            # Interrupt expensive queries after roughly one million VM steps.
            ticks = 0

            def stop_expensive_query():
                nonlocal ticks
                ticks += 1
                return ticks >= 1000

            db.set_progress_handler(stop_expensive_query, 1000)
            try:
                actual = self._read(db, sql)
            except sqlite3.Error as error:
                if "no such column" in str(error):
                    return "column_error"
                return "sql_error"
            return self.compare(actual, expected, challenge.ordered)

    @staticmethod
    def _read(db, sql):
        # execute rejects multiple statements; authorizer rejects writes.
        cursor = db.execute(sql)
        if cursor.description is None:
            raise sqlite3.OperationalError("Submit one read-only query.")
        return len(cursor.description), cursor.fetchall()

    def compare(self, actual, expected, ordered: bool) -> str:
        width, rows = actual
        expected_width, wanted = expected
        if width != expected_width:
            return "columns"
        if len(rows) < len(wanted):
            return "too_few"
        if len(rows) > len(wanted):
            return "too_many"
        if rows == wanted:
            return "match"
        # Multisets retain duplicate counts while ignoring column aliases.
        if Counter(rows) != Counter(wanted):
            return "values"
        return "order" if ordered else "match"


class RoseTutor:
    def __init__(self, challenge: Challenge, checker: AnswerChecker):
        self.challenge = challenge
        self.checker = checker  # Injected dependency, not a hidden singleton.
        self.last_outcome = None

    def submit(self, sql: str) -> str:
        self.last_outcome = self.checker.check(self.challenge, sql)
        if self.last_outcome == "match":
            return "Your answer matches the sample results."
        if self.last_outcome in {"sql_error", "column_error"}:
            return "Check your SQL syntax and column names, then retry."
        return self.challenge.feedback.get(self.last_outcome,
                                            "Review your query and retry.")

    def another_clue(self) -> str:
        if self.last_outcome is None:
            return "Submit a query before requesting another clue."
        if self.last_outcome == "match":
            return "Your answer matches; try another challenge."
        return self.challenge.clues.get(self.last_outcome,
                                        "Check your SQL syntax and column names.")
