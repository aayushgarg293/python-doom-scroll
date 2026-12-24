"""SQL support for scripts/verify_cards.py: runs a SQL pack's cards and checks them.

A SQL pack ships a small dataset (`dataset` in pack.json: .sql files that
create and fill a few tables). Every card's query runs on a fresh in-memory
copy of it, after the card's own hidden `setup`, if it has one.

SQLite (Python's built-in sqlite3) is the reference: what a card shows is what
SQLite returns. Cards teach standard SQL that behaves the same in PostgreSQL
and MySQL, so the same query also runs three more ways, and all must agree:

  * SQLite with text compared ignoring case, the way MySQL compares text by
    default ('pune' = 'Pune' is true there);
  * DuckDB, a strict database that behaves like PostgreSQL: it refuses a
    GROUP BY that names a column it can't pick, divides 7 / 2 as 3.5 (MySQL
    does too; PostgreSQL gives 3, so / needs a decimal on one side), treats "double quotes" as names, and sorts
    NULLs last;
  * DuckDB again, with every table's rows added in the opposite order, so a
    result that depends on the order rows happen to be stored in (LIMIT
    without ORDER BY, or ties in ORDER BY) is caught.

A card that shows a difference between databases on purpose says so in its
`quirk` (shown on the card); quirk cards skip the cross-checks.
Foreign keys with ON DELETE CASCADE (or SET NULL, SET DEFAULT) work the same
in PostgreSQL, MySQL and SQLite, but DuckDB doesn't support them, so cards
using them skip the two DuckDB runs (see FK_ACTION).
Today's date (CURRENT_DATE, NOW()) is refused on every card, quirk or not:
its answer changes every day. A query that never finishes (a WITH RECURSIVE
with no stop) is cut off and fails the card, without running in DuckDB.
ROLLUP, CUBE and GROUPING SETS are refused too: SQLite has none of them.

Results use one text form everywhere (card JSON, data/tables.json, the app):
a header line of column names, then one line per row, cells joined by " | ".
NULL shows as NULL; whole numbers without ".0".
"""

from __future__ import annotations

import datetime
import decimal
import json
import os
import re
import sqlite3
from dataclasses import dataclass, field
from pathlib import Path

try:
    import duckdb  # pip install -r scripts/requirements.txt
except ImportError:  # pragma: no cover - reported once per run
    duckdb = None

SEP = " | "
NULL_TEXT = "NULL"
MAX_RESULT_ROWS = 8
MAX_SHOWN_TABLES = 2
TABLE_WARN_LINE_CHARS = 34
MAX_DECIMALS = 2
COLUMN_NAME = re.compile(r"^[a-z_][a-z0-9_]*$")
TABLE_NAME = re.compile(r"^[a-z_][a-z0-9_]*$")

# A card's `error` names the kind of failure, in words that fit every database.
# Each maps to how SQLite words it.
ERROR_KINDS: dict[str, str] = {
    "unknown column": r"no such column",
    "unknown table": r"no such table",
    "syntax error": r"syntax error|incomplete input|unrecognized token",
    "ambiguous column": r"ambiguous column name",
    "NOT NULL constraint": r"NOT NULL constraint failed",
    "UNIQUE constraint": r"UNIQUE constraint failed",
    "FOREIGN KEY constraint": r"FOREIGN KEY constraint failed",
    "CHECK constraint": r"CHECK constraint failed",
    "table already exists": r"table \S+ already exists",
    "wrong number of values": r"values for \d+ columns|has \d+ columns but \d+ values were supplied|same number of terms",
    "aggregate misuse": r"misuse of aggregate",
    "window misuse": r"misuse of window function",  # e.g. ROW_NUMBER() in WHERE
}

# Things that work in SQLite but not the same way in PostgreSQL and MySQL.
# Checked outside text in quotes and comments. A card with a `quirk` may use them.
LINTS: list[tuple[re.Pattern[str], str]] = [
    (re.compile(r'"'), 'double quotes: use single quotes for text (PostgreSQL reads "x" as a column name, MySQL as text)'),
    (re.compile(r"\|\|"), "|| joins text in PostgreSQL and SQLite but means OR in MySQL: use CONCAT(a, b)"),
    (re.compile(r"=="), "== is SQLite-only: use ="),
    (re.compile(r"\bLIMIT\s+\d+\s*,", re.I), "LIMIT a, b is MySQL-only: use LIMIT b OFFSET a"),
    (re.compile(r"\b(IFNULL|IIF|GROUP_CONCAT|TOTAL|PRINTF|INSTR|TYPEOF|DATETIME|STRFTIME|JULIANDAY|UNIXEPOCH|RANDOM|ISNULL)\s*\(", re.I),
     "a function that isn't the same in PostgreSQL and MySQL (COALESCE, CONCAT and friends are)"),
    (re.compile(r"\b(GLOB|NOTNULL)\b", re.I), "GLOB and NOTNULL aren't in MySQL: use LIKE, IS NOT NULL"),
    (re.compile(r"\b(EXTRACT|DATE_ADD|DATE_SUB|DATEDIFF|DATE_TRUNC|DATE_PART|TO_CHAR|TO_DATE|DATE|TIME|TIMESTAMP)\s*\(|"
                r"\b(DATE|TIME|TIMESTAMP)\s+'|\bINTERVAL\b", re.I),
     "date functions and date literals differ in every database (SQLite has no EXTRACT): keep dates as "
     "'YYYY-MM-DD' text and use SUBSTRING, or explain it in a quirk"),
    (re.compile(r"\bGROUPS\s+(BETWEEN|UNBOUNDED|CURRENT|\d)|\bEXCLUDE\s+(CURRENT|GROUP|TIES|NO\s+OTHERS)\b", re.I),
     "GROUPS frames and EXCLUDE aren't in MySQL: use a ROWS frame, or explain it in a quirk"),
    (re.compile(r"\bIS\s+(NOT\s+)?DISTINCT\s+FROM\b", re.I),
     "IS DISTINCT FROM works in PostgreSQL and SQLite, but MySQL writes <=> instead: explain it in a quirk"),
    (re.compile(r"<=>"), "<=> is MySQL-only (PostgreSQL and SQLite write IS NOT DISTINCT FROM)"),
    (re.compile(r"\bON\s+CONFLICT\b", re.I),
     "ON CONFLICT (an upsert) works in PostgreSQL and SQLite, but MySQL writes ON DUPLICATE KEY UPDATE: explain it in a quirk"),
    (re.compile(r"\bON\s+DUPLICATE\s+KEY\b", re.I), "ON DUPLICATE KEY UPDATE is MySQL-only (PostgreSQL and SQLite write ON CONFLICT)"),
    (re.compile(r"\bRETURNING\b", re.I), "RETURNING works in PostgreSQL and SQLite but not MySQL: end with a SELECT, or explain it in a quirk"),
    (re.compile(r"\bMERGE\s+INTO\b", re.I), "MERGE isn't in SQLite or MySQL: use an upsert (ON CONFLICT, with a quirk) or an UPDATE and an INSERT"),
    (re.compile(r"\b(STRING_AGG|LISTAGG)\s*\(", re.I),
     "STRING_AGG isn't in MySQL (it writes GROUP_CONCAT(x ORDER BY x SEPARATOR ', ')): explain it in a quirk"),
    (re.compile(r"\b(MEDIAN|PERCENTILE_CONT|PERCENTILE_DISC|PERCENTILE|QUANTILE\w*)\s*\(", re.I),
     "MEDIAN and PERCENTILE_CONT aren't in every database (PostgreSQL writes PERCENTILE_CONT(0.5) WITHIN GROUP "
     "(ORDER BY x), MySQL has neither): find the middle with ROW_NUMBER and COUNT, or explain it in a quirk"),
    (re.compile(r"\bFILTER\s*\(\s*WHERE\b", re.I),
     "FILTER (WHERE ...) isn't in MySQL: use SUM(CASE WHEN ... THEN 1 ELSE 0 END), or explain it in a quirk"),
    (re.compile(r"\bEXPLAIN\b", re.I), "EXPLAIN prints a different plan in every database: teach it in a quiz, not in code"),
    (re.compile(r"\bAUTOINCREMENT\b", re.I), "AUTOINCREMENT is SQLite-only (PostgreSQL and MySQL each have their own way)"),
    (re.compile(r"\bINSERT\s+OR\b|\bREPLACE\s+INTO\b", re.I), "INSERT OR / REPLACE INTO aren't standard SQL"),
    (re.compile(r"\bTEXT\b", re.I), "use VARCHAR(n) for text columns (MySQL's TEXT can't be a key, and CAST AS TEXT fails there)"),
    (re.compile(r"\b(select|from|where|group by|order by|having|join|insert into|values|update|set|delete|create table|limit)\b"),
     "write SQL keywords in capitals (SELECT, FROM ...), as the rest of the pack does"),
]


@dataclass
class Outcome:
    """What one run of a card's SQL did."""

    ok: bool
    # The result of the last statement, if it returned rows.
    header: list[str] | None = None
    rows: list[tuple] | None = None
    error: str = ""
    # Where it failed: "dataset", "setup" or "code".
    failed_in: str = ""
    # The tables after the run, for checking a card's `tables`.
    snapshot: dict[str, tuple[list[str], list[tuple]]] = field(default_factory=dict)
    # Text longer than its column's VARCHAR(n) or CHAR(n), as "table.column 'value'".
    too_long: list[str] = field(default_factory=list)


# ---------- text helpers ----------


def mask(sql: str) -> str:
    """The SQL with text in quotes and comments blanked out, for pattern checks."""
    out = []
    i, n = 0, len(sql)
    while i < n:
        ch = sql[i]
        if ch == "'":
            j = i + 1
            while j < n:
                if sql[j] == "'" and j + 1 < n and sql[j + 1] == "'":
                    j += 2
                    continue
                if sql[j] == "'":
                    break
                j += 1
            out.append("'" + " " * max(0, j - i - 1) + ("'" if j < n else ""))
            i = j + 1
        elif sql.startswith("--", i):
            j = sql.find("\n", i)
            j = n if j == -1 else j
            out.append(" " * (j - i))
            i = j
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def split_statements(sql: str) -> list[str]:
    """Splits SQL into statements; text after the last ';' counts as one more."""
    statements, buf = [], ""
    for ch in sql:
        buf += ch
        if ch == ";" and sqlite3.complete_statement(buf):
            statements.append(buf.strip())
            buf = ""
    statements.append(buf.strip())
    # Comment lines above a statement belong to the file, not the statement.
    statements = [re.sub(r"\A(?:[ \t]*(?:--[^\n]*)?\n)+", "", s + "\n").strip() for s in statements]
    return [s for s in statements if mask(s).strip().strip(";").strip()]


def top_level(sql: str) -> str:
    """The masked SQL with everything inside brackets removed."""
    s = mask(sql)
    while True:
        t = re.sub(r"\([^()]*\)", " ", s)
        if t == s:
            return t
        s = t


def has_order_by(statement: str) -> bool:
    return re.search(r"\bORDER\s+BY\b", top_level(statement), re.I) is not None


def format_value(v: object) -> str:
    if v is None:
        return NULL_TEXT
    if isinstance(v, bool):
        return str(v)
    if isinstance(v, (float, decimal.Decimal)):
        f = float(v)
        return str(int(f)) if f.is_integer() else repr(f)
    return str(v)


def to_text(header: list[str], rows: list[tuple]) -> str:
    lines = [SEP.join(header)] + [SEP.join(format_value(v) for v in row) for row in rows]
    return "\n".join(lines)


def parse_text(text: str) -> tuple[list[str], list[list[str]]] | None:
    """A result in text form → (header, rows), or None if it isn't one."""
    if not isinstance(text, str) or not text.strip():
        return None
    lines = text.split("\n")
    table = [line.split(SEP) for line in lines]
    width = len(table[0])
    if any(len(r) != width for r in table) or any(not c.strip() for c in table[0]):
        return None
    return table[0], table[1:]


def same_rows_any_order(a: str, b: str) -> bool:
    pa, pb = parse_text(a), parse_text(b)
    return bool(pa and pb) and pa[0] == pb[0] and sorted(pa[1]) == sorted(pb[1])


def normalize(v: object) -> object:
    """A value as it compares across databases: numbers by value, dates as text."""
    if isinstance(v, (float, decimal.Decimal)):
        f = float(v)
        return int(f) if f.is_integer() else round(f, 6)
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v.isoformat()
    return v


DIVISION_MESSAGE = ("/ divides whole numbers differently (7 / 2 is 3 in PostgreSQL and SQLite, 3.5000 in MySQL): "
                    "make one side a decimal, as in 7 * 1.0 / 2 or 100.0 * passed / total")
DECIMAL = re.compile(r"(?<![\w.])\d+\.\d+")
# Words that end the term on the left of a /, e.g. SELECT in "SELECT 7 / 2".
TERM_START = re.compile(r"\b(SELECT|WHERE|AND|OR|NOT|THEN|ELSE|WHEN|CASE|ON|BY|HAVING|SET|AS|IN|IS|LIKE|BETWEEN)\b", re.I)


def left_term(masked: str, slash: int) -> str:
    """The multiplication chain just left of the / at `slash`: "100.0 * passed" in "ROUND(100.0 * passed / total, 1)"."""
    depth, j = 0, slash - 1
    while j >= 0:
        c = masked[j]
        if c == ")":
            depth += 1
        elif c == "(":
            if depth == 0:
                break
            depth -= 1
        elif depth == 0 and c in "+-,=<>;":
            break
        j -= 1
    term = masked[j + 1:slash]
    # A keyword inside brackets (the THEN of a CASE in COUNT(CASE ... THEN 1 END)) doesn't start the term.
    starts = [m.end() for m in TERM_START.finditer(term) if term[:m.start()].count("(") == term[:m.start()].count(")")]
    return term[starts[-1]:] if starts else term


def whole_number_division(masked: str) -> bool:
    """A / with no decimal number on either side, which PostgreSQL and MySQL work out differently.

    Allowed: a decimal in the multiplication just before it (7 * 1.0 / 2, 100.0 * passed / total)
    or straight after it (marks / 2.0). Not allowed: passed / total * 100.0, which divides first.
    """
    for m in re.finditer(r"/", masked):
        right = masked[m.end():]
        if re.match(r"\s*\(?\s*\d+\.\d+", right):
            continue
        if DECIMAL.search(left_term(masked, m.start())):
            continue
        return True
    return False


# Refused even on a quirk card: what these return changes every day, so no card can say what it shows.
TODAY = re.compile(r"\b(CURRENT_DATE|CURRENT_TIME|CURRENT_TIMESTAMP|LOCALTIME|LOCALTIMESTAMP)\b|\b(NOW|SYSDATE|CURDATE|GETDATE)\s*\(", re.I)
TODAY_MESSAGE = ("today's date or time changes every day, so no card can say what it returns: "
                 "write the date as text ('2026-07-03'), or teach it in a quiz")

# Refused even on a quirk card: SQLite (the reference) has none of these, so the card couldn't run.
NO_ROLLUP = re.compile(r"\b(ROLLUP|CUBE)\s*\(|\bWITH\s+ROLLUP\b|\bGROUPING\s+SETS\b|\bGROUPING\s*\(", re.I)
NO_ROLLUP_MESSAGE = ("SQLite has no ROLLUP, CUBE or GROUPING SETS, so this can't be checked: build the totals with "
                     "UNION ALL, and teach ROLLUP in a quiz (with a quirk) whose code doesn't use it")

# Dividing by zero: SQLite and MySQL give NULL, DuckDB infinity, PostgreSQL an error.
DIVIDE_BY_ZERO_HINT = ("that looks like a division by zero (SQLite and MySQL give NULL, PostgreSQL an error, DuckDB "
                       "infinity): divide by NULLIF(x, 0), which gives NULL everywhere")


def lint(sql: str) -> list[str]:
    masked = mask(sql)
    problems = []
    for pattern, message in LINTS:
        if pattern.search(masked):
            problems.append(message)
    if whole_number_division(masked):
        problems.append(DIVISION_MESSAGE)
    if changes_what_it_reads(sql):
        problems.append("MySQL refuses an UPDATE or DELETE whose subquery reads the table being changed: "
                        "read another table in the subquery, or explain it in a quirk")
    if recursive_text_path(sql):
        problems.append("text built up in a WITH RECURSIVE fails in PostgreSQL (the start part's type must be cast) and "
                        "MySQL (cut to the start part's length): explain it in a quirk, or count levels with numbers")
    if update_from(sql):
        problems.append("UPDATE ... FROM works in PostgreSQL and SQLite, but MySQL joins instead (UPDATE a JOIN b ...): "
                        "set the column from a subquery, or explain it in a quirk")
    if commit_without_begin(sql):
        problems.append("COMMIT or ROLLBACK with no BEGIN before it: SQLite refuses it, PostgreSQL only warns "
                        "and MySQL does nothing, so start the transaction with BEGIN")
    return problems


def changes_what_it_reads(sql: str) -> bool:
    """UPDATE t ... (SELECT ... FROM t) or DELETE FROM t WHERE ... (SELECT ... FROM t)."""
    for statement in split_statements(sql):
        masked = mask(statement)
        m = re.match(r"\s*(?:UPDATE|DELETE\s+FROM)\s+([A-Za-z_][A-Za-z0-9_]*)", masked, re.I)
        if not m:
            continue
        inner, depth = [], 0
        for c in masked[m.end():]:
            depth += c == "("
            inner.append(c if depth > 0 else " ")
            depth -= c == ")"
        if re.search(rf"\b(FROM|JOIN)\s+{m.group(1)}\b", "".join(inner), re.I):
            return True
    return False


def recursive_text_path(sql: str) -> bool:
    """WITH RECURSIVE building text with CONCAT: only SQLite and DuckDB take it as written."""
    masked = mask(sql)
    return bool(re.search(r"\bWITH\s+RECURSIVE\b", masked, re.I) and re.search(r"\bCONCAT\s*\(", masked, re.I))


def update_from(sql: str) -> bool:
    """An UPDATE with its own FROM (outside brackets): PostgreSQL and SQLite only."""
    for statement in split_statements(sql):
        masked = mask(statement)
        if not re.match(r"\s*UPDATE\b", masked, re.I):
            continue
        flat, depth = [], 0
        for c in masked:
            depth += c == "("
            flat.append(c if depth == 0 else " ")
            depth -= c == ")"
        if re.search(r"\bFROM\b", "".join(flat), re.I):
            return True
    return False


def commit_without_begin(sql: str) -> bool:
    """A COMMIT or ROLLBACK with no transaction open: the databases disagree on what that does."""
    open_tx = False
    for statement in split_statements(sql):
        word = mask(statement).strip().upper()
        if re.match(r"(BEGIN|START\s+TRANSACTION)\b", word):
            open_tx = True
        elif re.match(r"(COMMIT|ROLLBACK|END)\b", word):
            if not open_tx:
                return True
            open_tx = False
    return False


# PostgreSQL, MySQL and SQLite all carry out ON DELETE CASCADE (and SET NULL, SET DEFAULT), but
# DuckDB refuses to make such a table ("FOREIGN KEY constraints cannot use CASCADE ..."). Cards
# using them skip the DuckDB cross-checks; the case-insensitive SQLite check still runs.
FK_ACTION = re.compile(r"\bON\s+(DELETE|UPDATE)\s+(CASCADE|SET\s+NULL|SET\s+DEFAULT)\b", re.I)


# ---------- running ----------


def with_nocase(statement: str) -> str:
    """CREATE TABLE with every text column compared ignoring case, as MySQL does."""
    if not re.match(r"\s*CREATE\s+TABLE\b", statement, re.I) or re.search(r"\bAS\s+SELECT\b", statement, re.I):
        return statement
    return re.sub(r"\b(VARCHAR\s*\(\s*\d+\s*\)|CHAR\s*\(\s*\d+\s*\)|TEXT)", r"\1 COLLATE NOCASE", statement, flags=re.I)


def reverse_inserts(statements: list[str]) -> list[str]:
    """Reverses each run of INSERTs into the same table, so rows are stored the other way round.
    A table whose foreign key points at itself (staff.boss_id) keeps its order: a row can only
    be added once the row it points at exists."""
    self_ref = set()
    for s in statements:
        made = re.match(r"\s*CREATE\s+TABLE\s+([A-Za-z_][A-Za-z0-9_]*)", s, re.I)
        if made and re.search(rf"\bREFERENCES\s+{made.group(1)}\b", s, re.I):
            self_ref.add(made.group(1).lower())
    out: list[str] = []
    run: list[str] = []
    run_table = None
    for s in statements + [""]:
        m = re.match(r"\s*INSERT\s+INTO\s+([A-Za-z_][A-Za-z0-9_]*)", s, re.I)
        table = m.group(1).lower() if m else None
        if table in self_ref:
            out.extend(reversed(run))
            run, run_table = [], None
            out.append(s)
            continue
        if table is not None and table == run_table:
            run.append(s)
            continue
        out.extend(reversed(run))
        run, run_table = ([s], table) if table is not None else ([], None)
        if table is None and s:
            out.append(s)
    return out


def _snapshot_sqlite(con: sqlite3.Connection) -> dict[str, tuple[list[str], list[tuple]]]:
    snap = {}
    names = [r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid")]
    for name in names:
        try:
            cur = con.execute(f'SELECT * FROM "{name}" ORDER BY rowid')
        except sqlite3.Error:
            cur = con.execute(f'SELECT * FROM "{name}"')
        snap[name] = ([d[0] for d in cur.description], cur.fetchall())
    return snap


# A query that never stops (WITH RECURSIVE with no stop condition) is cut off after this many
# thousand SQLite steps, a second or so, and the card fails with RUNAWAY instead of hanging.
MAX_STEPS_THOUSANDS = 20_000
RUNAWAY = ("runs on and on without finishing (a WITH RECURSIVE with no stop condition?): "
           "add a WHERE to its repeating part, or teach the endless loop in a quiz")


def _too_long_sqlite(con: sqlite3.Connection) -> list[str]:
    """SQLite and DuckDB store text of any length in a VARCHAR(n); PostgreSQL refuses it and MySQL
    refuses or cuts it. Lists every value longer than its column allows."""
    out = []
    for (name,) in con.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY rowid"):
        for _cid, col, decl, *_ in con.execute(f'PRAGMA table_info("{name}")'):
            m = re.fullmatch(r"\s*(?:VAR)?CHAR(?:ACTER)?(?:\s+VARYING)?\s*\(\s*(\d+)\s*\)\s*", decl or "", re.I)
            if not m:
                continue
            for (v,) in con.execute(f'SELECT "{col}" FROM "{name}"'):
                if isinstance(v, str) and len(v) > int(m.group(1)):
                    out.append(f"{name}.{col} {v!r}")
    return out


def run_sqlite(dataset: list[str], setup: list[str], code: list[str], nocase: bool = False, snapshot: bool = False) -> Outcome:
    con = sqlite3.connect(":memory:", isolation_level=None)
    steps = [0]

    def guard() -> int:
        steps[0] += 1
        return 1 if steps[0] > MAX_STEPS_THOUSANDS else 0

    con.set_progress_handler(guard, 1000)
    try:
        # PostgreSQL and MySQL always enforce foreign keys; SQLite only when asked.
        con.execute("PRAGMA foreign_keys = ON")
        for part, statements in (("dataset", dataset), ("setup", setup)):
            for s in statements:
                try:
                    con.execute(with_nocase(s) if nocase else s)
                except sqlite3.Error as exc:
                    return Outcome(False, error=str(exc), failed_in=part)
        header = rows = None
        for s in code:
            try:
                cur = con.execute(with_nocase(s) if nocase else s)
                if cur.description:
                    header, rows = [d[0] for d in cur.description], cur.fetchall()
                else:
                    header = rows = None
            except sqlite3.Error as exc:
                return Outcome(False, error=RUNAWAY if steps[0] > MAX_STEPS_THOUSANDS else str(exc), failed_in="code")
        if not snapshot:
            return Outcome(True, header, rows)
        return Outcome(True, header, rows, snapshot=_snapshot_sqlite(con), too_long=_too_long_sqlite(con))
    finally:
        con.close()


def run_duckdb(dataset: list[str], setup: list[str], code: list[str], returns_rows: bool) -> Outcome:
    con = duckdb.connect(":memory:")
    try:
        for part, statements in (("dataset", dataset), ("setup", setup)):
            for s in statements:
                try:
                    con.execute(s)
                except duckdb.Error as exc:
                    return Outcome(False, error=first_line(str(exc)), failed_in=part)
        header = rows = None
        for i, s in enumerate(code):
            try:
                cur = con.execute(s)
            except duckdb.Error as exc:
                return Outcome(False, error=first_line(str(exc)), failed_in="code")
            if i == len(code) - 1 and returns_rows:
                header, rows = [d[0] for d in cur.description], cur.fetchall()
        return Outcome(True, header, rows)
    finally:
        con.close()


def first_line(text: str) -> str:
    return text.strip().splitlines()[0] if text.strip() else text


def error_kind(message: str) -> str:
    for kind, pattern in ERROR_KINDS.items():
        if re.search(pattern, message):
            return kind
    return ""


# ---------- the pack's dataset ----------


@dataclass
class Dataset:
    statements: list[str]
    reversed_statements: list[str]
    tables: dict[str, str]  # table name -> its rows in text form


def load_dataset(pack_dir: Path, files: list[str], report, where_pack: str) -> Dataset | None:
    statements: list[str] = []
    for rel in files:
        path = pack_dir / rel
        if not path.exists():
            report.error(where_pack, f"dataset lists {rel}, which doesn't exist")
            return None
        statements += split_statements(path.read_text(encoding="utf-8"))
    on_disk = sorted(str(p.relative_to(pack_dir)) for p in (pack_dir / "data").glob("*.sql"))
    for rel in on_disk:
        if rel not in files:
            report.error(where_pack, f"{rel} exists but isn't in pack.json's dataset")
    for problem in sorted({p for s in statements for p in lint(s)}):
        report.error(where_pack, f"dataset: {problem}")

    out = run_sqlite(statements, [], [], snapshot=True)
    if not out.ok:
        report.error(where_pack, f"dataset doesn't load in SQLite: {out.error}")
        return None
    tables: dict[str, str] = {}
    for name, (header, rows) in out.snapshot.items():
        if not TABLE_NAME.match(name):
            report.error(where_pack, f"dataset table {name!r}: use a lower-case name")
        for col in header:
            if not COLUMN_NAME.match(col):
                report.error(where_pack, f"dataset table {name}: column {col!r} needs a lower-case name")
        for row in rows:
            for v in row:
                if isinstance(v, str) and (SEP.strip() in v or "\n" in v or v == NULL_TEXT):
                    report.error(where_pack, f"dataset table {name}: the value {v!r} can't be shown in a result table")
                if isinstance(v, float):
                    report.error(where_pack, f"dataset table {name}: {v!r}: keep to whole numbers and text (decimals print differently in each database)")
        tables[name] = to_text(header, rows)
    rev = reverse_inserts(statements)
    if duckdb is not None:
        for label, stmts in (("", statements), (" (rows added in reverse)", rev)):
            d = run_duckdb(stmts, [], [], False)
            if not d.ok:
                report.error(where_pack, f"dataset doesn't load in DuckDB{label}: {d.error}")
    return Dataset(statements, rev, tables)


def check_tables_json(pack_dir: Path, dataset: Dataset, report, where_pack: str, write: bool) -> None:
    """data/tables.json is the app's copy of the dataset; it must match the .sql files."""
    path = pack_dir / "data" / "tables.json"
    wanted = json.dumps(dataset.tables, indent=2, ensure_ascii=False) + "\n"
    current = path.read_text(encoding="utf-8") if path.exists() else None
    if current == wanted:
        return
    if write:
        path.write_text(wanted, encoding="utf-8")
        print(f"wrote {path.relative_to(pack_dir.parent.parent.parent)}")
    else:
        report.error(where_pack, "data/tables.json is out of date with the dataset: run python3 scripts/verify_cards.py --write-tables")


# ---------- one card ----------


def _cross_variants(
    dataset: Dataset, setup: list[str], code: list[str], returns_rows: bool
) -> list[tuple[str, str, Outcome]]:
    """(name, hint, outcome) for each other way the card's SQL runs (DuckDB is left out for
    foreign keys with ON DELETE CASCADE and friends, which it doesn't support; see FK_ACTION)."""
    out = [
        (
            "SQLite comparing text ignoring case",
            "MySQL compares text ignoring upper/lower case by default, so it gives a different result here",
            run_sqlite(dataset.statements, setup, code, nocase=True),
        )
    ]
    if duckdb is not None and not any(FK_ACTION.search(mask(s)) for s in setup + code):
        out.append((
            "DuckDB",
            "a strict database (like PostgreSQL) disagrees",
            run_duckdb(dataset.statements, setup, code, returns_rows),
        ))
        out.append((
            "DuckDB with rows stored in reverse",
            "the result depends on the order rows happen to be stored in: add ORDER BY, and make sure it has no ties",
            run_duckdb(dataset.reversed_statements, reverse_inserts(setup), code, returns_rows),
        ))
    return out


def _rows_key(rows: list[tuple], ordered: bool) -> list:
    normal = [tuple(normalize(v) for v in r) for r in rows]
    return normal if ordered else sorted(normal, key=repr)


def run_card_sql(
    sql: str, card: dict, dataset: Dataset, where: str, report, label: str = "", cross: bool = True, shown: bool = True
) -> tuple[Outcome, str | None]:
    """Runs one piece of a card's SQL (its code, fix or proof). Returns the
    SQLite outcome and its result in text form (None if it returned no rows)."""
    setup = split_statements(card["setup"]) if isinstance(card.get("setup"), str) else []
    code = split_statements(sql)
    w = f"{where}{label}"
    if not code:
        report.error(w, "no SQL to run")
        return Outcome(False, error="empty"), None
    ref = run_sqlite(dataset.statements, setup, code, snapshot=True)
    if not ref.ok and ref.failed_in != "code":
        report.error(w, f"the card's setup fails: {ref.error}")
        return ref, None
    if ref.error == RUNAWAY:
        # Don't hand it to DuckDB, which would loop for ever.
        report.error(w, RUNAWAY)
        return ref, None

    # Only the last statement may return rows: a card shows one result.
    if ref.ok:
        for s in code[:-1]:
            if re.match(r"\s*(SELECT|WITH)\b", mask(s), re.I):
                report.error(w, "only the last statement may be a SELECT: a card shows one result")
                break

    text = None
    if ref.ok and ref.header is not None and not shown:
        return ref, to_text(ref.header, ref.rows)
    if ref.ok and ref.header is not None:
        for col in ref.header:
            if not COLUMN_NAME.match(col):
                report.error(w, f"result column {col!r}: give it a lower-case name with AS (PostgreSQL and MySQL name it differently)")
        if len(ref.rows) > MAX_RESULT_ROWS:
            report.error(w, f"returns {len(ref.rows)} rows; a card shows at most {MAX_RESULT_ROWS}")
        for row in ref.rows:
            for v in row:
                if isinstance(v, float) and not v.is_integer() and len(repr(v).split(".")[-1]) > MAX_DECIMALS:
                    report.error(w, f"returns {v!r}: round it with ROUND(x, {MAX_DECIMALS}) or less, since each database prints long decimals differently")
                if isinstance(v, str) and (SEP.strip() in v or "\n" in v):
                    report.error(w, f"returns {v!r}, which can't be shown in a result table")
        text = to_text(ref.header, ref.rows)
        for n, line in enumerate(text.split("\n"), 1):
            if len(line) > TABLE_WARN_LINE_CHARS:
                report.warn(w, f"result line {n} is {len(line)} characters; it may scroll sideways on a phone")
        last = top_level(code[-1])
        if len(ref.rows) >= 2 and not has_order_by(code[-1]) and re.search(
            r"\b(GROUP\s+BY|JOIN|DISTINCT|UNION|INTERSECT|EXCEPT|OVER)\b", last, re.I
        ):
            report.error(w, "add ORDER BY: grouped, joined, combined (UNION ...), windowed (OVER) or DISTINCT rows can come back in any order")

    if ref.ok and ref.too_long and not card.get("quirk"):
        report.error(w, f"stores {ref.too_long[0]}, longer than its column allows: SQLite keeps it whole, "
                        "but PostgreSQL refuses it and MySQL refuses or cuts it. Make it fit, or explain it in a quirk")

    if card.get("quirk") or not cross:
        return ref, text

    ordered = ref.ok and ref.header is not None and has_order_by(code[-1])
    refused_by = set()
    for name, hint, other in _cross_variants(dataset, setup, code, ref.ok and ref.header is not None):
        # The reversed-rows run failing the same way as DuckDB says nothing new.
        if name.startswith("DuckDB") and "DuckDB" in refused_by and not other.ok:
            continue
        if not other.ok:
            refused_by.add(name.split()[0])
        if other.failed_in in ("dataset", "setup"):
            report.error(w, f"the card's setup fails in {name}: {other.error}")
            continue
        if not ref.ok:
            if other.ok:
                report.error(w, f"SQLite refuses this, but {name} runs it: {hint}")
            continue
        if not other.ok:
            report.error(w, f"SQLite runs this, but {name} refuses it ({other.error}): {hint}, or explain it in a quirk")
            continue
        if ref.header is None:
            continue
        if other.rows is not None and any(isinstance(v, bool) for r in other.rows for v in r):
            report.error(w, "returns true/false, which PostgreSQL shows as t/f and MySQL as 1/0: return something else")
            continue
        if other.rows is not None and any(isinstance(v, float) and (v != v or v in (float("inf"), float("-inf")))
                                          for r in other.rows for v in r):
            report.error(w, f"{name} returns infinity where SQLite returns NULL: {DIVIDE_BY_ZERO_HINT}")
            continue
        if other.rows is None or _rows_key(other.rows, ordered) != _rows_key(ref.rows, ordered):
            shown = to_text(ref.header, other.rows or [])
            report.error(w, f"{name} returns {shown!r} instead of {text!r}: {hint}, or explain it in a quirk")
    return ref, text


def check_card(card: dict, where: str, dataset: Dataset, report, show: bool) -> None:
    ctype = card.get("type")
    code = card.get("code")

    for field_name in ("stdin", "files", "seed"):
        if field_name in card:
            report.error(where, f"'{field_name}' is for Python cards; a SQL card's data comes from the dataset or its 'setup'")
    quirk = card.get("quirk")
    if quirk is not None and (not isinstance(quirk, str) or not quirk.strip()):
        report.error(where, "'quirk' must be text: one line on how PostgreSQL, MySQL or SQLite differ here")
    if isinstance(card.get("setup"), str):
        if "tables" not in card:
            report.error(where, "a card with 'setup' must show its tables in 'tables' (the dataset alone would be out of date)")
        for problem in lint(card["setup"]):
            report.error(where, f"setup: {problem}")
    elif "setup" in card:
        report.error(where, "'setup' must be text (SQL)")

    if "try-it" in (card.get("tags") or []) and isinstance(code, str):
        # A learner's own database doesn't have the pack's dataset, so a try-it card (a series
        # finale too) makes and fills every table it uses.
        masked = mask(code)
        made = {m.lower() for m in re.findall(r"\bCREATE\s+TABLE\s+(\w+)", masked, re.I)}
        borrowed = sorted(t for t in dataset.tables if t.lower() not in made and re.search(rf"\b{re.escape(t)}\b", masked, re.I))
        if borrowed:
            report.error(where, f"a try-it card makes its own tables (a learner's database doesn't have the pack's "
                                f"{', '.join(borrowed)}): CREATE and fill a small one in the code")

    for sql_field in ("code", "fix", "setup"):
        if isinstance(card.get(sql_field), str) and TODAY.search(mask(card[sql_field])):
            report.error(where, f"{sql_field}: {TODAY_MESSAGE}")
        if isinstance(card.get(sql_field), str) and NO_ROLLUP.search(mask(card[sql_field])):
            report.error(where, f"{sql_field}: {NO_ROLLUP_MESSAGE}")

    for sql_field in ("code", "fix"):
        if isinstance(card.get(sql_field), str) and not card.get("quirk"):
            for problem in lint(card[sql_field]):
                report.error(where, f"{sql_field}: {problem}")

    if isinstance(code, str):
        ref, text = run_card_sql(code, card, dataset, where, report)
        if show:
            print(f"--- {where}\n{text if text is not None else '(no rows)'}" + ("" if ref.ok else f"\n[fails: {ref.error}]"))
        expected_error = card.get("error")
        if expected_error is not None:
            if expected_error not in ERROR_KINDS:
                report.error(where, f"error {expected_error!r} isn't a known kind (known: {sorted(ERROR_KINDS)})")
            elif ref.ok:
                report.error(where, f"was meant to fail with {expected_error!r}, but it ran fine and returned {text!r}")
            elif ref.failed_in == "code" and error_kind(ref.error) != expected_error:
                report.error(where, f"fails with {ref.error!r} ({error_kind(ref.error) or 'unknown kind'}), not {expected_error!r}")
        elif not ref.ok:
            if ref.failed_in == "code":
                report.error(where, f"the SQL fails: {ref.error}")
            return

        if ctype == "predict" and expected_error is None:
            if text is None:
                report.error(where, "a predict card's SQL must end with a SELECT: there's nothing to predict")
            elif card.get("answer") != text:
                report.error(where, f"SQLite returns {text!r}, but the card's answer is {card.get('answer')!r}")
        if ctype == "predict" and isinstance(card.get("options"), list):
            for o in card["options"]:
                if o != "Error" and parse_text(o) is None:
                    report.error(where, f"option {o!r} isn't a result table (header line, then rows, cells joined by ' | ') or \"Error\"")
            answer = card.get("answer")
            if isinstance(answer, str) and answer != "Error" and not has_order_by(split_statements(code)[-1] if split_statements(code) else ""):
                for o in card["options"]:
                    if o != answer and same_rows_any_order(o, answer):
                        report.error(where, f"option {o!r} has the same rows in another order; without ORDER BY that's right too")
        if "output" in card:
            if not isinstance(card["output"], str) or parse_text(card["output"]) is None and card["output"] != "":
                report.error(where, "'output' must be a result table in text form (header line, then rows, cells joined by ' | ')")
            elif expected_error is None and ctype != "bug" and card["output"] != (text or ""):
                report.error(where, f"SQLite returns {text!r}, but the card says {card['output']!r}")
            elif ctype == "bug" and expected_error is None and card["output"] != (text or ""):
                report.error(where, f"the broken SQL returns {text!r}, but the card says {card['output']!r}")
        elif ctype in ("syntax", "order") and expected_error is None and text is not None:
            report.error(where, f"SQLite returns {text!r}; add it as the card's 'output'")

        if ctype == "order" and ref.ok and text is not None:
            lines = code.split("\n")
            for i in range(len(lines) - 1):
                if lines[i] == lines[i + 1]:
                    continue
                swapped = "\n".join(lines[:i] + [lines[i + 1], lines[i]] + lines[i + 2:])
                setup = split_statements(card["setup"]) if isinstance(card.get("setup"), str) else []
                s = run_sqlite(dataset.statements, setup, split_statements(swapped))
                if s.ok and s.header is not None and to_text(s.header, s.rows) == text:
                    report.error(where, f"lines {i + 1} and {i + 2} can swap and it still returns the same: two right answers")

        fix = card.get("fix")
        if ctype == "bug" and isinstance(fix, str):
            fref, ftext = run_card_sql(fix, card, dataset, where, report, " (fix)")
            if show:
                print(f"--- {where} (fixed)\n{ftext if ftext is not None else '(no rows)'}")
            if not fref.ok:
                report.error(where, f"the fixed SQL doesn't work either: {fref.error}")
            elif expected_error is None and ftext == text:
                report.error(where, f"the fixed SQL returns the same as the broken SQL ({text!r}), so there's no visible bug")

    proof = card.get("proof")
    if isinstance(proof, str):
        pref, _ = run_card_sql(proof, card, dataset, where, report, " (proof)", cross=False, shown=False)
        if not pref.ok:
            report.error(where, f"proof fails: {pref.error}")
        elif pref.rows is None or len(pref.rows) != 1 or len(pref.rows[0]) != 1:
            report.error(where, "proof must return one value: 1 (true) or 0 (false)")
        else:
            value = pref.rows[0][0]
            said = "True" if value in (1, True) else "False" if value in (0, False) else repr(value)
            if said != card.get("answer"):
                report.error(where, f"proof returned {value!r} ({said}), but the card's answer is {card.get('answer')!r}")

    check_shown_tables(card, where, dataset, report)


def check_shown_tables(card: dict, where: str, dataset: Dataset, report) -> None:
    """A card's own `tables` (name → rows in text form) must match the data its SQL runs on."""
    tables = card.get("tables")
    if tables is None:
        return
    if not isinstance(tables, dict) or not all(isinstance(k, str) and isinstance(v, str) for k, v in tables.items()):
        report.error(where, "'tables' must map table names to their rows in text form")
        return
    if len(tables) > MAX_SHOWN_TABLES:
        report.error(where, f"at most {MAX_SHOWN_TABLES} tables fit on a card")
    setup = split_statements(card["setup"]) if isinstance(card.get("setup"), str) else []
    state = run_sqlite(dataset.statements, setup, [], snapshot=True)
    if not state.ok:
        return  # reported with the code
    for name, text in tables.items():
        parsed = parse_text(text)
        if name not in state.snapshot:
            report.error(where, f"tables: there's no table {name!r} before the card's SQL runs")
            continue
        if parsed is None:
            report.error(where, f"tables: {name} isn't in text form (header line, then rows, cells joined by ' | ')")
            continue
        header, rows = state.snapshot[name]
        wanted_cols = parsed[0]
        missing = [c for c in wanted_cols if c not in header]
        if missing:
            report.error(where, f"tables: {name} has no column(s) {missing}")
            continue
        picks = [header.index(c) for c in wanted_cols]
        truth = to_text(wanted_cols, [tuple(r[i] for i in picks) for r in rows])
        if truth != text:
            report.error(where, f"tables: {name} is really {truth!r}")
        if len(rows) > MAX_RESULT_ROWS:
            report.error(where, f"tables: {name} has {len(rows)} rows; a card shows at most {MAX_RESULT_ROWS}")


def duckdb_status() -> tuple[str, str] | None:
    """A problem to report if the DuckDB cross-check can't run, else None."""
    if duckdb is not None:
        return None
    msg = "DuckDB isn't installed, so SQL cards were only checked in SQLite: pip install -r scripts/requirements.txt"
    return ("error", msg) if os.environ.get("CI") else ("warn", msg)
