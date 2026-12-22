"""Trace cards: record a loop's variables pass by pass, with real Python.

A trace card shows its code and a little table: one column per watched
variable, one row for the values just before the first loop starts, then one
row for the values at the end of each pass of that loop. One cell is blank and
the reader picks its value. The rows on the card must be exactly what Python
records here, so a trace table is never typed in by hand without being checked.

How the recording works: the card's code is saved as main.py and run with
Python's tracing hook (sys.settrace). The first loop in the code (the `for` or
`while` that starts first) is the one traced, in the first function call (or
the module) where it runs. Values are written as repr() writes them, so text
keeps its quotes ('ab') and never looks like a name. A variable that doesn't
exist yet (a for loop's variable before the first pass) shows as MISSING.

A pass ends when the loop goes back to its first line (the next round, or the
final check that stops it), or leaves the loop some other way (break, return,
the end of the program). Loops inside the traced loop are part of its passes.
A loop inside a generator is followed across its yields: each yield only
pauses the generator, so a pass can end on the next call to next().
"""

from __future__ import annotations

import json
import re
from typing import Callable

MISSING = "\u2013"  # an en dash: this variable doesn't exist yet
MARK = "\x00TRACE"

# Run with the card's code saved as main.py beside it; WATCH is filled in.
HARNESS = r'''
import ast as _ast, dis as _dis, inspect as _inspect, json as _json, sys as _sys
_GENERATOR = _inspect.CO_GENERATOR
_YIELD = _dis.opmap["YIELD_VALUE"]
_RESUME = _dis.opmap["RESUME"]
_src = open("main.py", encoding="utf-8").read()
_watch = WATCH
_loops = [n for n in _ast.walk(_ast.parse(_src)) if isinstance(n, (_ast.For, _ast.While))]
_loop = min(_loops, key=lambda n: (n.lineno, n.col_offset)) if _loops else None
_rows = []
_st = {"frame": None, "pending": False, "done": False}

def _snap(frame):
    loc = frame.f_locals
    _rows.append([repr(loc[n]) if n in loc else MISSING for n in _watch])

def _local(frame, event, arg):
    st = _st
    if st["done"] or frame is not st["frame"]:
        return None
    if event == "line":
        if frame.f_lineno == _loop.lineno:
            if st["pending"]:
                _snap(frame)
            st["pending"] = False
        elif _loop.lineno < frame.f_lineno <= _loop.end_lineno:
            st["pending"] = True
        else:
            if st["pending"]:
                _snap(frame)
            st["done"] = True
    elif event == "return":
        if _paused(frame):
            return _local  # a generator paused at yield: its loop goes on when it's resumed
        if st["pending"]:
            _snap(frame)
        st["done"] = True
    return _local

def _probe(frame, event, arg):
    st = _st
    if st["frame"] is frame:
        return _local(frame, event, arg)
    if st["frame"] is None and event == "line" and frame.f_lineno == _loop.lineno:
        st["frame"] = frame
        _snap(frame)
        return _local
    return _probe if st["frame"] is None else None

def _paused(frame):
    # A generator's frame "returns" at every yield (it then stands on the
    # instruction just after it); it has really finished only when it didn't
    # stop at a yield.
    if not frame.f_code.co_flags & _GENERATOR:
        return False
    code, at = frame.f_code.co_code, frame.f_lasti
    return code[at] == _YIELD or (code[at] == _RESUME and at >= 2 and code[at - 2] == _YIELD)

def _start(frame, event, arg):
    if not _st["done"] and frame is _st["frame"]:
        return _local  # the traced generator, resumed
    if _st["done"] or _st["frame"] is not None or frame.f_code.co_filename != "main.py":
        return None
    return _probe

import builtins as _bi
if _loop is not None:
    _sys.settrace(_start)
try:
    exec(compile(_src, "main.py", "exec"), {"__name__": "__main__", "__builtins__": _bi})
finally:
    _sys.settrace(None)
print(MARK + _json.dumps({"loop": _loop is not None, "rows": _rows}))
'''


def harness(watch: list[str]) -> str:
    return (
        HARNESS.replace("WATCH", json.dumps(watch))
        .replace("MISSING", json.dumps(MISSING))
        .replace("MARK", json.dumps(MARK))
    )


RunOnce = Callable[[list, str, "str | None", "dict | None"], "tuple[int, str, str]"]


def record(run_once: RunOnce, runner: list, card: dict) -> tuple[list[list[str]] | None, str]:
    """The rows Python records for a trace card, or (None, why it couldn't)."""
    watch = card.get("watch")
    code = card.get("code")
    if not isinstance(code, str) or not isinstance(watch, list):
        return None, "needs 'code' and 'watch'"
    files = dict(card.get("files") or {})
    files["main.py"] = code
    status, stdout, stderr = run_once(runner, harness(watch), card.get("stdin"), files)
    if status == -1:
        return None, stderr
    if status != 0:
        last = stderr.strip().splitlines()[-1] if stderr.strip() else f"exit {status}"
        return None, f"code crashed: {last}"
    lines = [line for line in stdout.split("\n") if line.startswith(MARK)]
    if not lines:
        return None, "the trace recorder printed nothing"
    result = json.loads(lines[-1][len(MARK) :])
    if not result["loop"]:
        return None, "a trace card's code needs a for or while loop to trace"
    return result["rows"], ""


MAX_ROWS = 7  # the values before the loop, then up to 6 passes
MIN_ROWS = 2
MAX_COLUMNS = 4
CELL_WARN_CHARS = 16


def check_fields(card: dict, where: str, report) -> None:
    """A trace card's own fields: watch, rows and the blank cell (answer and options are checked as usual)."""
    for field in ("output", "error", "traceback", "fix", "added", "seed"):
        if field in card:
            report.error(where, f"trace cards have no '{field}': the table is the result")
    watch = card.get("watch")
    if not isinstance(watch, list) or not all(isinstance(w, str) and w.isidentifier() for w in watch):
        report.error(where, "'watch' must be a list of variable names, e.g. [\"left\", \"right\"]")
        return
    if not 1 <= len(watch) <= MAX_COLUMNS:
        report.error(where, f"'watch' needs 1 to {MAX_COLUMNS} variables (columns), has {len(watch)}")
    if len(set(watch)) != len(watch):
        report.error(where, "'watch' names a variable twice")
    rows = card.get("rows")
    if not isinstance(rows, list) or not all(isinstance(r, list) and all(isinstance(c, str) for c in r) for r in rows):
        report.error(where, "'rows' must be a list of rows, each a list of text cells")
        return
    if not MIN_ROWS <= len(rows) <= MAX_ROWS:
        report.error(where, f"'rows' needs {MIN_ROWS} to {MAX_ROWS} rows (before the loop, then a row per pass), has {len(rows)}")
    for n, row in enumerate(rows):
        if len(row) != len(watch):
            report.error(where, f"row {n} has {len(row)} cells, but 'watch' has {len(watch)} variables")
        for cell in row:
            if len(cell) > CELL_WARN_CHARS:
                report.warn(where, f"cell {cell!r} is {len(cell)} characters; the table may not fit a phone")
    blank = card.get("blank")
    if (
        not isinstance(blank, list)
        or len(blank) != 2
        or not all(isinstance(n, int) and not isinstance(n, bool) for n in blank)
    ):
        report.error(where, "'blank' must be [row, column], counted from 0, e.g. [2, 1]")
        return
    r, c = blank
    if not (0 <= r < len(rows) and 0 <= c < len(watch)):
        report.error(where, f"'blank' {blank} is outside the table")
        return
    if c < len(rows[r]) and rows[r][c] != card.get("answer"):
        report.error(where, f"the blank cell holds {rows[r][c]!r}, but the answer is {card.get('answer')!r}")
    if rows[r][c] == MISSING:
        report.error(where, "the blank cell can't be one where the variable doesn't exist yet")


def check_run(card: dict, where: str, runner: list, run_once: RunOnce, report, show: bool) -> None:
    rows, why = record(run_once, runner, card)
    compare(card, where, rows, why, "Python", report, show)


def compare(card: dict, where: str, rows: list[list[str]] | None, why: str, language: str, report, show: bool) -> None:
    if rows is None:
        report.error(where, why)
        return
    if show:
        print(f"--- {where} (trace)\n" + "\n".join(" | ".join(row) for row in rows))
    if rows != card.get("rows"):
        shown = json.dumps(rows, ensure_ascii=False)
        report.error(where, f"the trace differs from what {language} records, which is: {shown}")


# JavaScript: scripts/js_trace.cjs records the table with Node's inspector, stepping through the
# loop's function. This side finds the loop: the first line that starts with `for (` or `while (`,
# down to the `}` that closes it. Cards write loops in the usual way, `{` on the loop's own line.
JS_LOOP_START = re.compile(r"^\s*(?:for|while)\s*\(")
JS_DO_LOOP = re.compile(r"^\s*do\s*\{")


def js_loop(code: str) -> tuple[int, int, int] | str:
    """The first loop's first and closing lines (from 1) and the closing }'s column (from 0),
    or why there's no loop to trace."""
    lines = code.split("\n")
    for i, text in enumerate(lines):
        if JS_DO_LOOP.match(text):
            return "trace cards follow for and while loops, not do…while"
        if not JS_LOOP_START.match(text):
            continue
        depth, opened = 0, False
        for j in range(i, len(lines)):
            for col, ch in code_only(lines[j]):
                if ch == "{":
                    depth, opened = depth + 1, True
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        return (i + 1, j + 1, col) if j > i else f"line {i + 1}: write the traced loop's body on lines of its own"
            if not opened:
                return f"line {i + 1}: a traced loop's body goes in {{ }}, opened on the loop's own line"
        return f"line {i + 1}: the loop's {{ is never closed"
    return "a trace card's code needs a for or while loop to trace"


def code_only(line: str) -> list[tuple[int, str]]:
    """A line's characters, with their columns, outside its strings, template text and // comment,
    so braces in those don't count."""
    out: list[tuple[int, str]] = []
    quote, i = "", 0
    while i < len(line):
        ch = line[i]
        if quote:
            if ch == "\\":
                i += 1
            elif ch == quote:
                quote = ""
        elif ch in "'\"`":
            quote = ch
        elif line.startswith("//", i):
            break
        else:
            out.append((i, ch))
        i += 1
    return out


# A for…of / for…in variable, e.g. `for (const dish of menu) {` → dish (or each name of `[name, price]`).
JS_PASS_VARIABLE = re.compile(r"^\s*for\s*\(\s*(?:const|let|var)\s+(\w+|\[[\w\s,]*\]|\{[\w\s,]*\})\s+(?:of|in)\b")
# A classic for loop's own variables, e.g. `for (let i = 0, j = 4; …` → i, j.
JS_FOR_LET = re.compile(r"^\s*for\s*\(\s*let\s+([^;]*);")
# A variable made inside the loop's body, which ends with its pass.
JS_DECLARED = re.compile(r"^\s*(?:const|let)\s+(\w+|\[[\w\s,]*\]|\{[\w\s,]*\})\s*=")


def js_names(declared: str) -> list[str]:
    return re.findall(r"\w+", declared)


def js_watch_problems(code: str, loop: tuple[int, int], watch: list[str]) -> list[str]:
    """Watched names a JavaScript table can't show: ones made inside the loop's body."""
    lines = code.split("\n")
    inside = set()
    for text in lines[loop[0] : loop[1] - 1]:
        found = JS_DECLARED.match(text)
        if found:
            inside.update(js_names(found.group(1)))
    return [
        f"'{name}' is made inside the loop, so it's gone when a pass ends: watch a variable made before the loop"
        for name in watch
        if name in inside
    ]


RunTrace = Callable[[str, "dict | None", dict], "tuple[int, str, str]"]


def record_js(run_trace: RunTrace, card: dict) -> tuple[list[list[str]] | None, str]:
    """The rows Node records for a trace card, or (None, why it couldn't)."""
    watch, code = card.get("watch"), card.get("code")
    if not isinstance(code, str) or not isinstance(watch, list):
        return None, "needs 'code' and 'watch'"
    loop = js_loop(code)
    if isinstance(loop, str):
        return None, loop
    problems = js_watch_problems(code, loop, watch)
    if problems:
        return None, "; ".join(problems)
    first = code.split("\n")[loop[0] - 1]
    header = JS_PASS_VARIABLE.match(first)
    per_pass = js_names(header.group(1)) if header else []
    for_let = JS_FOR_LET.match(first)
    in_loop = re.findall(r"(?:^|,)\s*(\w+)\s*=", for_let.group(1)) if for_let else []
    spec = {
        "line": loop[0], "end": loop[1], "endColumn": loop[2], "watch": watch, "perPass": per_pass, "inLoop": in_loop,
    }
    status, stdout, stderr = run_trace(code, card.get("files"), spec)
    if status == -1:
        return None, stderr
    if status != 0:
        return None, f"code crashed: {stderr.strip().splitlines()[-1] if stderr.strip() else status}"
    lines = [line for line in stdout.split("\n") if line.startswith(MARK)]
    if not lines:
        return None, "the trace recorder printed nothing"
    result = json.loads(lines[-1][len(MARK) :])
    if not result["loop"]:
        return None, f"the loop at line {loop[0]} never ran"
    return result["rows"], ""


def check_run_js(card: dict, where: str, run_trace: RunTrace, report, show: bool) -> None:
    rows, why = record_js(run_trace, card)
    compare(card, where, rows, why, "Node", report, show)
