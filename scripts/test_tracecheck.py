"""Tests for trace cards (scripts/tracecheck.py) and the no-timing rule.

Run: python3 -m unittest discover -s scripts -p 'test_*.py'

Each test hands the checker a small card and looks for the rows Python
records, or the error the checker should (or shouldn't) raise.
"""

from __future__ import annotations

import unittest

import tracecheck
import verify_cards as vc

PY = vc.RUNNERS["python"]
M = tracecheck.MISSING


def rows_of(code: str, watch: list[str]) -> list[list[str]] | None:
    rows, why = tracecheck.record(vc.run_once, PY, {"code": code, "watch": watch})
    assert rows is not None or why, why
    return rows


def card(**over) -> dict:
    base = {
        "id": "dsa-test-001",
        "type": "trace",
        "topic": "t",
        "level": 1,
        "hook": "Watch the total grow.",
        "code": "total = 0\nfor run in [4, 6, 1]:\n    total += run",
        "watch": ["run", "total"],
        "rows": [[M, "0"], ["4", "4"], ["6", "10"], ["1", "11"]],
        "blank": [2, 1],
        "options": ["10", "6", "4", "11"],
        "answer": "10",
        "explanation": "4 + 6 is 10.",
    }
    base.update(over)
    return base


def errors(c: dict) -> list[str]:
    report = vc.Report()
    vc.check_fields(c, "card", {"t"}, report)
    vc.check_code(c, "card", PY, report, show=False)
    return report.errors


class Recording(unittest.TestCase):
    def test_for_loop_rows(self) -> None:
        self.assertEqual(rows_of("total = 0\nfor run in [4, 6, 1]:\n    total += run", ["run", "total"]),
                         [[M, "0"], ["4", "4"], ["6", "10"], ["1", "11"]])

    def test_two_pointers_while_loop(self) -> None:
        code = (
            "nums = [2, 3, 4, 6, 9]\nleft, right = 0, 4\n"
            "while nums[left] + nums[right] != 10:\n"
            "    if nums[left] + nums[right] < 10:\n        left += 1\n    else:\n        right -= 1"
        )
        self.assertEqual(rows_of(code, ["left", "right"]), [["0", "4"], ["0", "3"], ["1", "3"], ["2", "3"]])

    def test_break_ends_the_last_pass(self) -> None:
        code = "total = 0\nfor run in [4, 6, 1]:\n    if run == 6:\n        break\n    total += run\nprint(total)"
        self.assertEqual(rows_of(code, ["run", "total"]), [[M, "0"], ["4", "4"], ["6", "4"]])

    def test_loop_inside_a_function(self) -> None:
        code = "def best(xs):\n    top = 0\n    for x in xs:\n        top = max(top, x)\n    return top\nprint(best([3, 9, 2]))"
        self.assertEqual(rows_of(code, ["x", "top"]), [[M, "0"], ["3", "3"], ["9", "9"], ["2", "9"]])

    def test_only_the_first_call_is_traced(self) -> None:
        code = "def add(xs):\n    s = 0\n    for x in xs:\n        s += x\n    return s\nadd([1, 2])\nadd([5])"
        self.assertEqual(rows_of(code, ["s"]), [["0"], ["1"], ["3"]])

    def test_text_keeps_its_quotes_and_lists_show_whole(self) -> None:
        code = "word = ''\nstack = []\nfor ch in 'ab':\n    word = ch + word\n    stack.append(ch)"
        self.assertEqual(rows_of(code, ["word", "stack"]), [["''", "[]"], ["'a'", "['a']"], ["'ba'", "['a', 'b']"]])

    def test_inner_loops_belong_to_the_outer_pass(self) -> None:
        code = "steps = 0\nfor i in range(2):\n    for j in range(3):\n        steps += 1"
        self.assertEqual(rows_of(code, ["i", "steps"]), [[M, "0"], ["0", "3"], ["1", "6"]])

    def test_a_loop_that_never_runs_has_one_row(self) -> None:
        self.assertEqual(rows_of("n = 1\nwhile n > 5:\n    n -= 1", ["n"]), [["1"]])

    def test_a_loop_inside_a_generator_goes_on_after_each_yield(self) -> None:
        code = "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\nfor k in countdown(3):\n    pass"
        self.assertEqual(rows_of(code, ["n"]), [["3"], ["2"], ["1"], ["0"]])

    def test_a_generator_left_unfinished_keeps_the_passes_it_made(self) -> None:
        code = "def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1\ngen = countdown(3)\nprint(next(gen), next(gen))"
        self.assertEqual(rows_of(code, ["n"]), [["3"], ["2"]])

    def test_a_generator_that_returns_inside_its_loop(self) -> None:
        code = "def first(xs):\n    for x in xs:\n        yield x\n        return\nprint(list(first([4, 5])))"
        self.assertEqual(rows_of(code, ["x"]), [[M], ["4"]])

    def test_no_loop(self) -> None:
        rows, why = tracecheck.record(vc.run_once, PY, {"code": "n = 1", "watch": ["n"]})
        self.assertIsNone(rows)
        self.assertIn("needs a for or while loop", why)


class CardChecks(unittest.TestCase):
    def test_good_card_passes(self) -> None:
        self.assertEqual(errors(card()), [])

    def test_wrong_rows_are_caught(self) -> None:
        bad = card(rows=[[M, "0"], ["4", "4"], ["6", "11"], ["1", "11"]], blank=[1, 1], answer="4",
                   options=["4", "6", "10", "11"])
        self.assertTrue(any("differs from what Python records" in e for e in errors(bad)))

    def test_blank_must_hold_the_answer(self) -> None:
        self.assertTrue(any("blank cell holds" in e for e in errors(card(answer="11"))))

    def test_blank_cant_be_missing(self) -> None:
        bad = card(blank=[0, 0], answer=M, options=[M, "4", "6", "1"])
        self.assertTrue(any("doesn't exist yet" in e for e in errors(bad)))

    def test_blank_outside_the_table(self) -> None:
        self.assertTrue(any("outside the table" in e for e in errors(card(blank=[9, 0]))))

    def test_row_width_must_match_watch(self) -> None:
        bad = card(rows=[[M, "0"], ["4"], ["6", "10"], ["1", "11"]])
        self.assertTrue(any("row 1 has 1 cells" in e for e in errors(bad)))

    def test_trace_fields_on_other_cards(self) -> None:
        other = {"id": "x", "type": "quiz", "topic": "t", "level": 1, "hook": "Pick one.", "options": ["a", "b"],
                 "answer": "a", "explanation": "a.", "watch": ["n"]}
        self.assertTrue(any("only for trace cards" in e for e in errors(other)))

    def test_trace_card_needs_a_runnable_loop(self) -> None:
        bad = card(code="total = 1 / 0\nfor run in [1]:\n    total += run")
        self.assertTrue(any("crashed" in e for e in errors(bad)))


class Timing(unittest.TestCase):
    def test_import_time_is_refused(self) -> None:
        c = {"id": "x", "type": "syntax", "topic": "t", "level": 1, "hook": "How long?", "body": "b",
             "code": "import time\nprint(1)", "output": "1"}
        self.assertTrue(any("imports time or timeit" in e for e in errors(c)))

    def test_from_timeit_is_refused_in_a_proof(self) -> None:
        c = {"id": "x", "type": "truefalse", "topic": "t", "level": 1, "hook": "Fast?", "answer": "True",
             "explanation": "e", "proof": "from timeit import timeit\nprint(True)"}
        self.assertTrue(any("imports time or timeit" in e for e in errors(c)))

    def test_the_word_time_alone_is_fine(self) -> None:
        c = {"id": "x", "type": "syntax", "topic": "t", "level": 1, "hook": "Chai time.", "body": "b",
             "code": "time = 5\nprint(time)", "output": "5"}
        self.assertEqual(errors(c), [])


if __name__ == "__main__":
    unittest.main()
