"""Tests for the SQL card checker (scripts/sqlcheck.py).

Run: python3 -m unittest discover -s scripts -p 'test_*.py'

Each test hands the checker a small card that runs on the SQL pack's real
dataset, and looks for the error it should (or shouldn't) raise.
"""

from __future__ import annotations

import json
import unittest
from pathlib import Path

import sqlcheck

ROOT = Path(__file__).resolve().parent.parent
SQL_PACK = ROOT / "content" / "packs" / "sql"


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, where: str, msg: str) -> None:
        self.errors.append(msg)

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(msg)


def load() -> sqlcheck.Dataset:
    manifest = json.loads((SQL_PACK / "pack.json").read_text(encoding="utf-8"))
    report = Report()
    dataset = sqlcheck.load_dataset(SQL_PACK, manifest["dataset"], report, "pack.json")
    assert dataset is not None and not report.errors, report.errors
    return dataset


DATASET = load()


def check(**card) -> list[str]:
    card = {"id": "t", "topic": "select", "level": 1, "hook": "h", **card}
    report = Report()
    sqlcheck.check_card(card, "t", DATASET, report, show=False)
    return report.errors


def syntax(code: str, output: str, **extra) -> list[str]:
    return check(type="syntax", code=code, output=output, body="b", **extra)


def has(errors: list[str], words: str) -> bool:
    return any(words in e for e in errors)


@unittest.skipIf(sqlcheck.duckdb is None, "DuckDB isn't installed")
class CrossChecks(unittest.TestCase):
    def test_dividing_by_zero_points_at_nullif(self):
        errors = syntax("SELECT 1.0 * marks / (id - id) AS r\nFROM students\nWHERE id = 1;", "r\nNULL")
        self.assertTrue(has(errors, "NULLIF"), errors)
        safe = "SELECT 1.0 * marks / NULLIF(id - id, 0) AS r\nFROM students\nWHERE id = 1;"
        self.assertEqual(syntax(safe, "r\nNULL"), [])

    def test_a_good_card_passes(self):
        self.assertEqual(syntax("SELECT item\nFROM menu\nWHERE price > 35\nORDER BY price;", "item\nLassi\nMasala Dosa"), [])

    def test_group_by_naming_a_column_it_cannot_pick_is_refused(self):
        errors = syntax("SELECT name, COUNT(*) AS n\nFROM students\nGROUP BY city\nORDER BY n;", "")
        self.assertTrue(has(errors, "DuckDB refuses"), errors)

    def test_case_sensitive_text_comparison_differs_in_mysql(self):
        errors = syntax("SELECT name\nFROM students\nWHERE city = 'pune';", "name")
        self.assertTrue(has(errors, "ignoring case"), errors)

    def test_limit_without_order_by_depends_on_storage_order(self):
        errors = syntax("SELECT name\nFROM students\nLIMIT 2;", "name\nRiya\nArjun")
        self.assertTrue(has(errors, "rows stored in reverse"), errors)

    def test_ties_in_order_by_are_caught(self):
        errors = syntax("SELECT name\nFROM students\nORDER BY city;", "")
        self.assertTrue(has(errors, "rows stored in reverse"), errors)

    def test_null_sort_order_differs(self):
        errors = syntax("SELECT name, club\nFROM students\nWHERE city = 'Delhi'\nORDER BY club;", "name | club\nArjun | NULL\nDev | Music")
        self.assertTrue(has(errors, "strict database"), errors)

    def test_true_false_results_are_refused(self):
        errors = syntax("SELECT marks > 80 AS high\nFROM students\nWHERE id = 1;", "high\n1")
        self.assertTrue(has(errors, "true/false"), errors)

    def test_a_quirk_card_skips_the_cross_checks(self):
        errors = syntax("SELECT name\nFROM students\nWHERE city = 'pune';", "name", quirk="MySQL ignores case here, so it finds Riya and Kabir.")
        self.assertEqual(errors, [])


class Rules(unittest.TestCase):
    def test_wrong_output(self):
        self.assertTrue(has(syntax("SELECT item\nFROM menu\nWHERE id = 1;", "item\nSamosa"), "but the card says"))

    def test_predict_answer_must_match(self):
        errors = check(type="predict", code="SELECT price\nFROM menu\nWHERE id = 1;", options=["price\n15", "price\n20"], answer="price\n20", explanation="e")
        self.assertTrue(has(errors, "but the card's answer is"), errors)

    def test_unnamed_expression_columns_need_as(self):
        errors = syntax("SELECT COUNT(*)\nFROM students;", "COUNT(*)\n6")
        self.assertTrue(has(errors, "give it a lower-case name with AS"), errors)

    def test_long_decimals_must_be_rounded(self):
        errors = syntax("SELECT AVG(marks) AS avg_marks\nFROM students;", "avg_marks\n76.66666666666667")
        self.assertTrue(has(errors, "ROUND"), errors)
        self.assertEqual(syntax("SELECT ROUND(AVG(marks), 1) AS avg_marks\nFROM students;", "avg_marks\n76.7"), [])

    def test_whole_number_results_show_without_point_zero(self):
        self.assertEqual(syntax("SELECT ROUND(AVG(price)) AS avg_price\nFROM menu\nWHERE category = 'Snack';", "avg_price\n23"), [])

    def test_lints(self):
        self.assertTrue(has(syntax('SELECT name\nFROM students\nWHERE city = "Pune";', ""), "double quotes"))
        self.assertTrue(has(syntax("SELECT price / 2 AS half\nFROM menu\nWHERE id = 1;", "half\n7"), "divides whole numbers"))
        self.assertTrue(has(syntax("select name\nfrom students\nwhere id = 1;", "name\nRiya"), "capitals"))
        self.assertTrue(has(syntax("SELECT IFNULL(club, 'none') AS c\nFROM students\nWHERE id = 2;", "c\nnone"), "isn't the same"))

    def test_division_needs_a_decimal_on_one_side(self):
        division = sqlcheck.whole_number_division
        for ok in ["SELECT 7 * 1.0 / 2", "SELECT ROUND(100.0 * passed / total, 1)", "SELECT marks / 2.0",
                   "SELECT (marks * 1.0) / 2", "SELECT a + 1.5 * b / c", "SELECT 'a/b' AS t"]:
            self.assertFalse(division(sqlcheck.mask(ok)), ok)
        for bad in ["SELECT 7 / 2", "SELECT passed / total * 100.0", "SELECT 1.5 + passed / total",
                    "SELECT CAST(7 AS DECIMAL(5,2)) / 2", "SELECT ROUND(1.0, 1) + a / b"]:
            self.assertTrue(division(sqlcheck.mask(bad)), bad)
        self.assertEqual(syntax("SELECT ROUND(price * 1.0 / 4, 2) AS q\nFROM menu\nWHERE id = 1;", "q\n3.75"), [])

    def test_on_delete_cascade_skips_duckdb(self):
        code = ("CREATE TABLE clubs (id INTEGER PRIMARY KEY);\n"
                "CREATE TABLE members (id INTEGER PRIMARY KEY,\n"
                "  club_id INTEGER REFERENCES clubs (id) ON DELETE CASCADE);\n"
                "INSERT INTO clubs (id) VALUES (1);\n"
                "INSERT INTO members (id, club_id) VALUES (1, 1);\n"
                "DELETE FROM clubs WHERE id = 1;\n"
                "SELECT COUNT(*) AS n FROM members;")
        self.assertEqual(syntax(code, "n\n0"), [])

    def test_commit_or_rollback_needs_begin(self):
        self.assertTrue(has(syntax("UPDATE menu SET price = 1;\nROLLBACK;\nSELECT price FROM menu WHERE id = 1;", "price\n1"), "no BEGIN"))
        ok = "BEGIN;\nUPDATE menu SET price = 1;\nROLLBACK;\nSELECT price FROM menu WHERE id = 1;"
        self.assertEqual(syntax(ok, "price\n15"), [])
        self.assertTrue(has(syntax("EXPLAIN SELECT name FROM students;", ""), "EXPLAIN"))

    def test_try_it_cards_make_their_own_tables(self):
        errors = check(type="syntax", body="b", tags=["try-it"], code="SELECT name FROM students\nWHERE id = 1;", output="name\nRiya")
        self.assertTrue(has(errors, "makes its own tables"), errors)
        own = "CREATE TABLE snacks (item VARCHAR(9));\nINSERT INTO snacks (item) VALUES ('Chai');\nSELECT item FROM snacks;"
        self.assertEqual(check(type="syntax", body="b", tags=["try-it"], code=own, output="item\nChai"), [])

    def test_decimal_before_a_bracket_with_a_case_counts(self):
        code = "SELECT ROUND(100.0 * COUNT(CASE\n  WHEN club = 'Music' THEN 1 END)\n  / COUNT(*), 1) AS pct\nFROM students;"
        self.assertFalse(has(syntax(code, "pct\n33.3"), "decimal"))
        self.assertTrue(sqlcheck.whole_number_division(sqlcheck.mask("SELECT COUNT(CASE WHEN a THEN 1 END) / 2")))

    def test_date_functions_need_a_quirk(self):
        code = "SELECT EXTRACT(YEAR FROM DATE '2026-07-03') AS y;"
        errors = syntax(code, "y\n2026")
        self.assertTrue(has(errors, "date functions"), errors)
        cut = "SELECT SUBSTRING(day, 1, 7) AS month\nFROM topups\nWHERE id = 1;"
        self.assertEqual(syntax(cut, "month\n2026-07"), [])

    def test_todays_date_is_refused_even_with_a_quirk(self):
        errors = check(type="quiz", hook="h", options=["a", "b"], answer="a", explanation="e")
        self.assertEqual(errors, [])
        errors = syntax("SELECT CURRENT_DATE AS today;", "", quirk="Each database has its own.")
        self.assertTrue(has(errors, "changes every day"), errors)

    def test_groups_frames_need_a_quirk(self):
        code = "SELECT id, SUM(runs) OVER (\n  ORDER BY id GROUPS BETWEEN\n  1 PRECEDING AND CURRENT ROW) AS s\nFROM matches\nWHERE id < 3\nORDER BY id;"
        self.assertTrue(has(syntax(code, "id | s\n1 | 172\n2 | 317"), "GROUPS"))
        rows = code.replace("GROUPS", "ROWS")
        self.assertEqual(syntax(rows, "id | s\n1 | 172\n2 | 317"), [])

    def test_runaway_recursion_fails_instead_of_hanging(self):
        code = "WITH RECURSIVE n (i) AS (\n  SELECT 1 UNION ALL\n  SELECT i + 1 FROM n)\nSELECT COUNT(*) AS c FROM n;"
        self.assertTrue(has(syntax(code, "c\n1"), "without finishing"))

    def test_staff_tree_walks_in_every_database(self):
        code = ("WITH RECURSIVE up (id, name, depth) AS (\n  SELECT id, name, 1 FROM staff\n  WHERE boss_id IS NULL\n"
                "  UNION ALL SELECT s.id, s.name, depth + 1\n  FROM staff AS s JOIN up ON s.boss_id = up.id)\n"
                "SELECT MAX(depth) AS deepest FROM up;")
        self.assertEqual(syntax(code, "deepest\n4"), [])

    def test_string_agg_needs_a_quirk(self):
        code = "SELECT STRING_AGG(title, ', ' ORDER BY title) AS all_courses\nFROM courses;"
        out = "all_courses\nChess, Drawing, Python, SQL"
        self.assertTrue(has(syntax(code, out), "GROUP_CONCAT"))
        self.assertEqual(syntax(code, out, quirk="MySQL writes GROUP_CONCAT."), [])

    def test_median_needs_a_quirk(self):
        code = "SELECT MEDIAN(marks) AS mid\nFROM students;"
        self.assertTrue(has(syntax(code, "mid\n78"), "PERCENTILE_CONT"))
        # With a quirk the rule is quiet. (Whether the code then runs depends on how SQLite was built.)
        self.assertFalse(has(syntax(code, "mid\n78", quirk="PostgreSQL and MySQL have no MEDIAN."), "PERCENTILE_CONT"))

    def test_rollup_is_refused_even_with_a_quirk(self):
        code = "SELECT category, SUM(price) AS total\nFROM menu\nGROUP BY ROLLUP (category);"
        self.assertTrue(has(syntax(code, "x", quirk="SQLite has no ROLLUP."), "UNION ALL"))

    def test_is_distinct_from_needs_a_quirk(self):
        code = "SELECT COUNT(*) AS n FROM students\nWHERE club IS DISTINCT FROM 'Chess';"
        found = syntax(code, "n\n1")
        self.assertTrue(has(found, "<=>"), found)

    def test_text_too_long_for_its_column_needs_a_quirk(self):
        code = "CREATE TABLE t (code VARCHAR(3));\nINSERT INTO t VALUES ('Mumbai');\nSELECT code FROM t;"
        self.assertTrue(has(syntax(code, "code\nMumbai"), "longer than its column allows"))
        self.assertEqual(syntax(code, "code\nMumbai", quirk="PostgreSQL refuses it."), [])
        fits = "CREATE TABLE t (code VARCHAR(3));\nINSERT INTO t VALUES ('PNQ');\nSELECT code FROM t;"
        self.assertEqual(syntax(fits, "code\nPNQ"), [])

    def test_mysql_traps_in_bulk_changes(self):
        same = "DELETE FROM orders\nWHERE qty < (SELECT MAX(qty)\n  FROM orders);\nSELECT COUNT(*) AS n FROM orders;"
        self.assertTrue(has(syntax(same, "n\n1"), "reads the table being changed"))
        other = "DELETE FROM orders\nWHERE item_id IN (SELECT id\n  FROM menu WHERE category = 'Drink');\nSELECT COUNT(*) AS n FROM orders;"
        self.assertEqual(syntax(other, "n\n4"), [])
        path = ("WITH RECURSIVE t (id, path) AS (\n  SELECT id, name FROM staff WHERE id = 1\n  UNION ALL SELECT s.id, CONCAT(path, '>', s.name)\n"
                "  FROM staff AS s JOIN t ON s.boss_id = t.id)\nSELECT COUNT(*) AS n FROM t;")
        self.assertTrue(has(syntax(path, "n\n7"), "WITH RECURSIVE"))

    def test_upserts_and_update_from_need_a_quirk(self):
        upsert = ("CREATE TABLE stock (item VARCHAR(9) PRIMARY KEY, n INTEGER);\nINSERT INTO stock VALUES ('Chai', 1);\n"
                  "INSERT INTO stock VALUES ('Chai', 5)\n  ON CONFLICT (item) DO UPDATE\n  SET n = stock.n + excluded.n;\nSELECT n FROM stock;")
        self.assertTrue(has(syntax(upsert, "n\n6"), "ON CONFLICT"))
        self.assertEqual(syntax(upsert, "n\n6", quirk="MySQL writes ON DUPLICATE KEY UPDATE."), [])
        joined = "UPDATE menu SET price = o.qty\nFROM orders AS o\nWHERE o.item_id = menu.id AND o.id = 1;\nSELECT price FROM menu WHERE id = 1;"
        self.assertTrue(has(syntax(joined, "price\n2"), "UPDATE ... FROM"))
        sub = "UPDATE menu SET price = (\n  SELECT qty FROM orders WHERE id = 1)\nWHERE id = 1;\nSELECT price FROM menu WHERE id = 1;"
        self.assertEqual(syntax(sub, "price\n2"), [])

    def test_filter_needs_a_quirk(self):
        code = "SELECT COUNT(*) FILTER (\n  WHERE city = 'Pune') AS pune\nFROM students;"
        self.assertTrue(has(syntax(code, "pune\n2"), "FILTER"), "FILTER")
        self.assertEqual(syntax(code, "pune\n2", quirk="MySQL has no FILTER: use SUM(CASE WHEN ...)."), [])

    def test_grouped_rows_need_order_by(self):
        errors = syntax("SELECT city, COUNT(*) AS n\nFROM students\nGROUP BY city;", "")
        self.assertTrue(has(errors, "add ORDER BY"), errors)

    def test_combined_and_windowed_rows_need_order_by(self):
        union = syntax("SELECT city AS place\nFROM students\nUNION\nSELECT category\nFROM menu;", "")
        self.assertTrue(has(union, "add ORDER BY"), union)
        window = syntax("SELECT name,\n  RANK() OVER (ORDER BY marks) AS r\nFROM students;", "")
        self.assertTrue(has(window, "add ORDER BY"), window)

    def test_reordered_distractor_is_refused_without_order_by(self):
        errors = check(
            type="predict",
            code="SELECT name\nFROM students\nWHERE marks > 85;",
            options=["name\nMeera\nDev", "name\nDev\nMeera"],
            answer="name\nMeera\nDev",
            explanation="e",
        )
        self.assertTrue(has(errors, "same rows in another order"), errors)

    def test_expected_error_kind(self):
        self.assertEqual(check(type="bug", code="SELECT nme\nFROM students;", fix="SELECT name\nFROM students;", error="unknown column", explanation="e"), [])
        errors = check(type="predict", code="SELECT name\nFROM student;", options=["Error", "name"], answer="Error", error="unknown column", explanation="e")
        self.assertTrue(has(errors, "not 'unknown column'"), errors)

    def test_window_function_in_where_is_window_misuse(self):
        code = "SELECT name FROM students\nWHERE ROW_NUMBER() OVER (ORDER BY marks) = 1;"
        errors = check(type="predict", code=code, options=["Error", "name"], answer="Error", error="window misuse", explanation="e")
        self.assertEqual(errors, [])

    def test_foreign_keys_are_enforced(self):
        errors = check(type="syntax", body="b", code="DELETE FROM students\nWHERE id = 1;", error="FOREIGN KEY constraint")
        self.assertEqual(errors, [])

    def test_order_card_with_two_right_answers(self):
        code = "UPDATE menu SET price = 16 WHERE id = 1;\nUPDATE menu SET price = 21 WHERE id = 2;\nSELECT price FROM menu WHERE id < 3 ORDER BY id;"
        errors = check(type="order", code=code, output="price\n16\n21", explanation="e")
        self.assertTrue(has(errors, "can swap"), errors)

    def test_only_the_last_statement_returns_rows(self):
        errors = syntax("SELECT name FROM students;\nSELECT item FROM menu;", "")
        self.assertTrue(has(errors, "only the last statement"), errors)

    def test_setup_needs_tables_and_they_must_be_true(self):
        setup = "UPDATE menu SET price = 18 WHERE id = 1;"
        code = "SELECT price\nFROM menu\nWHERE id = 1;"
        self.assertTrue(has(syntax(code, "price\n18", setup=setup), "must show its tables"))
        good = {"menu": "item | price\nChai | 18\nSamosa | 20\nVada Pav | 25\nMasala Dosa | 60\nLassi | 40\nGulab Jamun | 30"}
        self.assertEqual(syntax(code, "price\n18", setup=setup, tables=good), [])
        bad = {"menu": good["menu"].replace("18", "15")}
        self.assertTrue(has(syntax(code, "price\n18", setup=setup, tables=bad), "is really"))

    def test_proof(self):
        self.assertEqual(check(type="truefalse", answer="True", explanation="e", proof="SELECT COUNT(*) = 6 FROM students;"), [])
        errors = check(type="truefalse", answer="False", explanation="e", proof="SELECT COUNT(*) = 6 FROM students;")
        self.assertTrue(has(errors, "proof returned"), errors)


class Helpers(unittest.TestCase):
    def test_split_statements_keeps_semicolons_in_text(self):
        self.assertEqual(
            sqlcheck.split_statements("SELECT 'a;b' AS x;\n-- just a comment\nSELECT 1 AS y"),
            ["SELECT 'a;b' AS x;", "SELECT 1 AS y"],
        )

    def test_mask_blanks_text_and_comments(self):
        self.assertEqual(sqlcheck.mask("SELECT 'it''s' -- hi\nFROM t"), "SELECT '     '      \nFROM t")

    def test_order_by_inside_brackets_doesnt_count(self):
        self.assertFalse(sqlcheck.has_order_by("SELECT RANK() OVER (ORDER BY marks) AS r FROM students"))
        self.assertTrue(sqlcheck.has_order_by("SELECT name FROM students ORDER BY name"))

    def test_reverse_inserts(self):
        statements = ["CREATE TABLE a (x INTEGER)", "INSERT INTO a VALUES (1)", "INSERT INTO a VALUES (2)", "CREATE TABLE b (y INTEGER)", "INSERT INTO b VALUES (3)"]
        self.assertEqual(
            sqlcheck.reverse_inserts(statements),
            ["CREATE TABLE a (x INTEGER)", "INSERT INTO a VALUES (2)", "INSERT INTO a VALUES (1)", "CREATE TABLE b (y INTEGER)", "INSERT INTO b VALUES (3)"],
        )

    def test_text_form(self):
        self.assertEqual(sqlcheck.to_text(["a", "b"], [(1, None), (2.5, "x")]), "a | b\n1 | NULL\n2.5 | x")
        self.assertEqual(sqlcheck.parse_text("a | b\n1 | 2"), (["a", "b"], [["1", "2"]]))
        self.assertIsNone(sqlcheck.parse_text("a | b\n1"))


if __name__ == "__main__":
    unittest.main()
