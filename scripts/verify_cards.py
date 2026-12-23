#!/usr/bin/env python3
"""Check every content pack before it ships.

For each pack in content/packs/<id>/ this script:
  * checks the pack manifest (pack.json) and that every card file is listed
    in it and imported by the pack's index.ts;
  * checks each card's fields: required ones per type, no unknown ones,
    unique ids, unique hooks, valid topic, options and answer, and the
    writing limits from CLAUDE.md (hook words, body words, code lines);
  * runs every card's code with real Python (packs with "runner": "python")
    and compares what it printed with the card:
      - syntax cards: the printed text must equal `output`;
      - predict cards: the printed text must equal `answer`;
      - cards with `error`: the code must crash with exactly that error,
        and a predict card's answer must then be "Error";
      - every run happens in a fresh, empty temporary folder; a card's `files`
        (pretend files, name -> contents) are written there first, and a
        `.py` file among them can be imported by the code, like a module of your own;
      - code that uses `random`, builds a set or calls hash() is run several
        times and must print the same thing every time (a set of words can
        print in a different order on each run, and a text's hash changes),
        so a card can't be right only by luck;
      - cards with `stdin`: that text is typed in for any input() calls.
        When input() shows a prompt, the typed text is echoed after it, the
        way a terminal shows it ("Your name? Riya" on its own line);
      - syntax cards with `seed`: random is seeded with it first, so a
        program using random (a series finale) prints one fixed sample run;
      - true/false cards with `proof`: the hidden proof code must print the
        card's answer, True or False;
      - order cards: `code` is the program in the right order, and must
        print `output`. The app shows its lines jumbled. Swapping any two
        neighbouring lines, or two neighbouring blocks (a line with the
        indented lines under it, like two whole functions), must not work
        just as well (that would be a second right answer);
      - cards with `traceback`: the code, saved and run as main.py, must print
        exactly that error message (wrapper frames, folders and the ^^^
        markers under runtime errors are trimmed first);
      - any printed `object at 0x…` fails: memory addresses change between
        runs, so a card can't promise one;
      - pick cards ("which is better?"): snippets A (`code`) and B (`alt`)
        must both run and print the same. The better one must pass ruff
        (pinned in requirements-dev.txt; E, W, F, N and A rules, blank-line
        rules aside), and a card naming a `rule` must have ruff flag the
        worse one with it; one without a rule says `"judgement": true`;
      - syntax cards with `before` (a refactor): the old code must run and
        print exactly what the new `code` prints;
      - cards with `pytest`: the card's `code` is saved as main.py beside its
        files, which include a test_*.py; pytest (pinned in
        requirements-dev.txt) runs there and its report (FAILED lines and the
        summary, timing removed) must equal `pytest`. A predict card's answer
        is then the summary line; on a bug card the fix must pass every test;
      - cards with `mypy`: the card's `code` is saved as main.py beside its
        files and mypy (pinned) checks it, with no config and no cache. Its
        report (error lines, then the summary) must equal `mypy`. The code
        still runs as usual, since Python itself ignores type hints. On a
        bug card mypy must find an error, and none in the fix;
      - cards with `memory` (a picture of memory: names, arrows, boxes): the
        code (the fix, on a bug card) runs as main.py, then the checker
        describes what the card's chosen names point at and everything they
        reach, objects numbered in the order found. It must equal `memory`
        (copy it from --show). At most 4 names and 5 objects;
      - cards whose code prints something that changes between Python
        versions (sys.getsizeof, sys.getrefcount, gc, dis, __pycache__ names,
        sys.implementation, sys._is_gil_enabled)
        must carry `"version": "3.13"`, the version they were checked on,
        and a stamped card fails on any other version, so that moving to a
        new Python means rechecking and restamping those cards together;
      - bug cards: `fix` is `code` with exactly one line changed. The broken
        code must crash with `error`, or print `output` (its wrong result);
        the fix must run without crashing and behave differently;
      - trace cards: the table of `watch`ed variables, before the first loop
        and after each pass, must be exactly what Python records (see
        scripts/tracecheck.py), and the blank cell must hold the answer;
      - code that imports time or timeit is refused: a timing changes from
        run to run, so speed is shown by counting steps instead;
      - code that imports a library (NumPy, pandas, Matplotlib) runs only
        when the installed version is the one requirements-dev.txt pins, so
        its output can't drift; a card whose output belongs to one library
        version says so with a stamp like `"version": "pandas 3.1"`, and its
        printed lines warn past 34 characters (a table wider than a phone);
      - cards with `chart`: the code runs with Matplotlib's off-screen
        backend, and the checker reads back the one chart it drew (pandas'
        .plot too): title, axis names, each line, bar set, scatter or
        histogram with its numbers, legend labels, and the y-range when the
        code sets it. It must equal `chart` (see scripts/chartcheck.py). On a
        bug card it's the broken code's chart, and the fix draws another.

Cards are checked four at a time (CARD_WORKERS sets how many); --show checks
them one by one, so what it prints stays in order.
  * checks series (multi-part mini projects): every part names a series
    listed in pack.json, a series' parts sit together in one file, and its
    last part is a try-it card holding the whole program (up to
    TRY_IT_MAX_LINES lines; every other part keeps the normal limit);
  * checks cover cards: their `image` names a PNG in the pack's art/ folder
    that the pack's index.ts registers in its images;
  * checks the look fields: topic colours against src/palette.json, doodles
    against src/doodles/doodles.json, and moods;
  * JavaScript packs ("runner": "javascript"): every card's code is saved as
    main.js in a fresh temporary folder and run with `node main.js`, the way a
    learner runs a file. scripts/js_prelude.cjs is loaded first (never shown):
    it reports the name of any crash, even one inside a promise, and seeds
    Math.random for cards with a `seed`. What console.log printed must match
    the card exactly, as Node prints it ([ 1, 2, 3 ], { name: 'Riya' }). Code
    using Math.random, setTimeout, setInterval or Date runs several times and
    must print the same each time. A true/false proof prints true or false.
    Node's major version must be NODE_MAJOR (an error in CI, a warning
    elsewhere), since console.log's formatting can change between versions.
    A `traceback` is what Node prints as the code crashes (the prelude steps
    aside for that run), compared exactly once the card's folder is trimmed
    from paths and Node's own frames and version line are left out. A card
    whose files hold an index.html is a browser card: main.js runs on that page,
    built in jsdom (scripts/js_browser.cjs); its `actions` (clicks, typing) run
    once the script has settled, and its `page` must be the page afterwards;
  * SQL packs ("runner": "sql"): loads the pack's dataset and runs every
    card's SQL on a fresh in-memory copy of it, with SQLite as the reference
    and cross-checks that the result is the same in the ways PostgreSQL and
    MySQL behave (see scripts/sqlcheck.py). data/tables.json, the app's copy of
    the dataset, must match the .sql files (--write-tables rewrites it).

Exit code 1 if anything is wrong, so CI fails.

Usage:
  python3 scripts/verify_cards.py          # check everything
  python3 scripts/verify_cards.py --show   # also print what each card's code prints
  python3 scripts/verify_cards.py --write-tables   # rebuild SQL packs' data/tables.json
  python3 scripts/verify_cards.py --pack sql       # check one pack only
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from importlib import metadata
from pathlib import Path

import sqlcheck
import chartcheck
import tracecheck

ROOT = Path(__file__).resolve().parent.parent
PACKS_DIR = ROOT / "content" / "packs"

PALETTE = set(json.loads((ROOT / "src" / "palette.json").read_text(encoding="utf-8")))
DOODLES = set(json.loads((ROOT / "src" / "doodles" / "doodles.json").read_text(encoding="utf-8")))
MOODS = {"arcade", "zine"}

CARD_TYPES = {"fact", "syntax", "predict", "quiz", "truefalse", "bug", "order", "pick", "cover", "trace"}
COMMON_REQUIRED = {"id", "type", "topic", "level", "hook"}
REQUIRED_BY_TYPE = {
    "fact": {"body"},
    "syntax": {"code", "body"},
    "predict": {"code", "options", "answer", "explanation"},
    "quiz": {"options", "answer", "explanation"},
    "truefalse": {"answer", "explanation"},
    "bug": {"code", "fix", "explanation"},
    "order": {"code", "output", "explanation"},
    "pick": {"code", "alt", "answer", "explanation"},
    "cover": {"image"},
    "trace": {"code", "watch", "rows", "blank", "options", "answer", "explanation"},
}
OPTIONAL_FIELDS = {
    "body", "code", "output", "options", "answer", "explanation", "error", "stdin", "tags",
    "mood", "note", "doodle", "proof", "fix", "files", "series", "added", "seed", "image", "traceback",
    "alt", "rule", "judgement", "before", "pytest", "mypy", "memory", "version", "chart",
    "watch", "rows", "blank",  # trace cards only
    "actions", "page",  # browser cards (JavaScript packs) only
    "setup", "tables", "quirk",  # SQL packs only
}
TRACE_ONLY_FIELDS = {"watch", "rows", "blank"}
CONSOLE_UNCAUGHT = re.compile(r"^Uncaught (?:\(in promise\) )?")
BROWSER_FIELDS = {"actions", "page"}
BROWSER_PAGE = "index.html"
ACTIONS_MAX = 4
SELECTOR_MAX_CHARS = 20
SQL_ONLY_FIELDS = {"setup", "tables", "quirk"}
PYTHON_ONLY_FIELDS = {"traceback", "alt", "rule", "judgement", "before", "pytest", "mypy", "memory", "version"} | TRACE_ONLY_FIELDS
QUIRK_MAX_WORDS = 25
OUTPUT_FORMATS = {"text", "table"}
# Timings change from run to run (and phone to phone), so no card may rest on one.
TIMING = re.compile(r"^\s*(?:import\s+(?:time|timeit)\b|from\s+(?:time|timeit)\s+import\b)", re.M)
ALLOWED_TAGS = {"try-it"}

HOOK_MAX_WORDS = 12
BODY_WARN_WORDS = 60
BODY_MAX_WORDS = 75
EXPLANATION_MAX_WORDS = 40
CODE_MAX_LINES = 7
TRY_IT_MAX_LINES = 12  # a try-it card (and so a series finale) shows a whole program to type out
SERIES_MIN_PARTS = 3
SERIES_MAX_PARTS = 8
CODE_WARN_LINE_CHARS = 34  # wider lines need sideways scrolling on a phone
REFACTOR_WARN_LINES = 10  # a refactor card shows the code twice, before and after
PICK_WARN_LINES = 4  # a pick card shows two snippets, so each one stays short
# Pick cards: the better snippet must pass these ruff rules (the pycodestyle, pyflakes, pep8-naming and
# builtins sets). Blank-line rules (E3) and E226 (spaces around * and /, which PEP 8 leaves to taste)
# only count when a card names them as its rule: cards are too short for two blank lines between parts.
RUFF_SELECT = ["E", "W", "F", "N", "A"]
RUFF_IGNORE = ["E3", "E226"]
RULE_CODE = re.compile(r"^[A-Z]{1,3}[0-9]{3,4}$")
MAX_OPTION_CHARS = 60
NOTE_MAX_WORDS = 6
RUN_TIMEOUT_SECONDS = 5
REPEAT_RUNS = 12  # code using random or sets must print the same thing this many times
# random, set(), a set literal like {"chai", "tea"} (no colon, so not a dictionary), .add(, and hash()
# (a text's hash changes from run to run)
UNSTEADY = re.compile(r"""\brandom\b|\bset\(|\{\s*["'][^{}:]*\}|\.add\(|\bhash\(""")
MAX_FILES = 2
FILE_MAX_LINES = 6
PY_FILE_MAX_LINES = CODE_MAX_LINES  # a module or test file is code, so it gets code's limit
PYTEST_TYPES = {"syntax", "predict", "quiz", "bug"}
MYPY_TYPES = {"syntax", "predict", "quiz", "bug"}
MYPY_SUMMARY = re.compile(r"^(Success: no issues found in 1 source file|Found \d+ errors? in 1 file \(checked 1 source file\))$")
# Code whose output depends on the Python version (sizes, reference counts, bytecode, cache file names):
# such a card must say which version it was checked on, as `"version": "3.13"`.
VERSION_BOUND = re.compile(r"\bgetsizeof\b|\bgetrefcount\b|\bdis\b|__pycache__|\bcache_tag\b|\bversion_info\b|\bsys\.version\b|\bget_instructions\b|\bgc\.|\b_is_gil_enabled\b|\bsys\.implementation\b")
VERSION_STAMP = re.compile(r"^3\.[0-9]+$")
RUNNING_VERSION = f"{sys.version_info.major}.{sys.version_info.minor}"
# Libraries cards may import. Their versions are pinned in requirements-dev.txt, and a card's output is
# checked only against the pinned version. A stamp names the library as readers know it ("pandas 3.1").
LIBRARIES = {"numpy": "NumPy", "pandas": "pandas", "matplotlib": "Matplotlib"}
LIBRARY_IMPORT = re.compile(r"^\s*(?:import|from)\s+(numpy|pandas|matplotlib)\b", re.M)
LIBRARY_STAMP = re.compile(r"^(" + "|".join(LIBRARIES.values()) + r") ([0-9]+\.[0-9]+)$")
OUTPUT_WARN_LINE_CHARS = CODE_WARN_LINE_CHARS  # a library card's printed table must fit a phone too
CARD_WORKERS = int(os.environ.get("CARD_WORKERS", "4"))


def pinned_versions() -> dict[str, str]:
    """Library -> version, from the `name==version` lines of requirements-dev.txt."""
    pins: dict[str, str] = {}
    path = ROOT / "requirements-dev.txt"
    for line in path.read_text(encoding="utf-8").splitlines() if path.exists() else []:
        name, _, version = line.split("#", 1)[0].strip().partition("==")
        if name.lower() in LIBRARIES and version:
            pins[name.lower()] = version.strip()
    return pins


def installed_version(library: str) -> str | None:
    try:
        return metadata.version(library)
    except metadata.PackageNotFoundError:
        return None


def library_problem(library: str, pins: dict[str, str]) -> str | None:
    """Why cards importing this library can't be checked here, or None when they can."""
    pin, have = pins.get(library), installed_version(library)
    if pin is None:
        return f"requirements-dev.txt doesn't pin {library}, so its cards' output could drift: add {library}==<version>"
    if have is None:
        return f"{library} isn't installed: pip install -r requirements-dev.txt"
    if have != pin:
        return f"{library} {have} is installed, but requirements-dev.txt pins {pin}: install the pin (pip install -r requirements-dev.txt), or move the pin and recheck every {library} card"
    return None


def card_libraries(card: dict) -> set[str]:
    """The libraries a card's code (or its fix, proof, alternative or old version) imports."""
    found: set[str] = set()
    for field in ("code", "fix", "proof", "alt", "before"):
        if isinstance(card.get(field), str):
            found.update(LIBRARY_IMPORT.findall(card[field]))
    for name, contents in (card.get("files") or {}).items() if isinstance(card.get("files"), dict) else []:
        if isinstance(name, str) and name.endswith(".py") and isinstance(contents, str):
            found.update(LIBRARY_IMPORT.findall(contents))
    return found


MEMORY_TYPES = {"syntax", "predict", "quiz", "truefalse", "bug"}
MEMORY_MAX_NAMES = 4
MEMORY_MAX_OBJECTS = 5
MEMORY_MAX_ITEMS = 6
MEMORY_WARN_ITEM_CHARS = 14  # a box's cell wider than this crowds a phone
MEMORY_REF = re.compile(r"^(.*: )?#([0-9]+)$")
FILE_NAME = re.compile(r"^[A-Za-z0-9_][A-Za-z0-9_.-]*$")

# How to run a card's code, per pack runner. Python's code is passed as the last argument;
# JavaScript's is saved as main.js and run as a file (see run_once).
JS_RUNNER = ["node"]
RUNNERS = {
    "python": [sys.executable, "-I", "-c"],
    "javascript": JS_RUNNER,
}
JS_PRELUDE = Path(__file__).resolve().parent / "js_prelude.cjs"
JS_ERROR_MARK = re.compile(r"^@@card-error (.+)$", re.M)
# scripts/js_browser.cjs: the page after a browser card's run, and why a browser card couldn't run.
JS_PAGE_MARK = re.compile(r"^@@card-page (.+)$", re.M)
JS_BROWSER_MARK = re.compile(r"^@@card-browser (.+)$", re.M)
# JavaScript that can print differently from run to run: random numbers, timers, the clock.
JS_UNSTEADY = re.compile(r"\bMath\.random\b|\bset(?:Timeout|Interval)\b|\bDate\b|\bperformance\b")
NODE_MAJOR = 26  # CI pins this Node version (.github/workflows); console.log's formatting can change between majors
# Fields a JavaScript card can't use: Node has no input(), and the rest are Python tools.
NOT_FOR_JS = {"stdin", "pytest", "mypy", "memory", "version"}
# Runners checked by their own module instead of a command line.
SQL_RUNNER = "sql"


class Report:
    def __init__(self) -> None:
        self.errors: list[str] = []
        self.warnings: list[str] = []

    def error(self, where: str, msg: str) -> None:
        self.errors.append(f"{where}: {msg}")

    def warn(self, where: str, msg: str) -> None:
        self.warnings.append(f"{where}: {msg}")


def word_count(text: str) -> int:
    return len(text.split())


# A card's own .py files sit in its folder, ready to import.
IMPORT_PRELUDE = "import sys as _s\n_s.path.insert(0, '')\ndel _s\n"


# Typed input isn't echoed when it comes from a pipe. A terminal shows it after
# the prompt, so the checker echoes it too, keeping `output` what a learner sees.
# (Prompt-less input() isn't echoed: the card's "You type" line shows it.)
ECHO_PRELUDE = (
    "import builtins as _b\n"
    "def _echo_input(prompt='', _read=_b.input):\n"
    "    if not prompt:\n"
    "        return _read()\n"
    "    typed = _read(prompt)\n"
    "    print(typed)\n"
    "    return typed\n"
    "_b.input = _echo_input\n"
    "del _b, _echo_input\n"
)


def run_once(
    runner: list[str],
    code: str,
    stdin: str | None,
    files: dict | None,
    seed: int | None = None,
    plain_crash: bool = False,
    trace: dict | None = None,
) -> tuple[int, str, str]:
    """Run code in a fresh temporary folder holding the card's files.
    Returns (exit code, stdout, stderr); exit code -1 means it timed out.
    plain_crash (JavaScript): let Node print a crash its own way, as a learner sees it.
    trace (JavaScript): record a trace card's table (scripts/js_trace.cjs), given its loop and watched names."""
    if seed is not None and runner == RUNNERS["python"]:
        code = f"import random as _r\n_r.seed({int(seed)})\ndel _r\n" + code
    if stdin is not None and runner == RUNNERS["python"]:
        code = ECHO_PRELUDE + code
    if any(isinstance(name, str) and name.endswith(".py") for name in (files or {})) and runner == RUNNERS["python"]:
        # -I keeps the card's folder off sys.path; a card's own .py files must be importable, as they are
        # when you run `python main.py` beside them.
        code = IMPORT_PRELUDE + code
    command, env = [*runner, code], {**os.environ, "MPLBACKEND": "Agg"}  # plt.show() opens no window
    if runner is JS_RUNNER:
        command = [node_path() or "node", "--require", str(JS_PRELUDE), "main.js"]
        env = {k: v for k, v in os.environ.items() if k not in ("FORCE_COLOR", "NODE_OPTIONS", "CARD_SEED", "CARD_PLAIN_CRASH", "CARD_TRACE")}
        env.update({"NO_COLOR": "1", "TZ": "UTC"})
        if plain_crash:
            env["CARD_PLAIN_CRASH"] = "1"
        if trace is not None:
            env["CARD_TRACE"] = json.dumps(trace)
        if seed is not None:
            env["CARD_SEED"] = str(int(seed))
    with tempfile.TemporaryDirectory(prefix="card-") as folder:
        for name, contents in (files or {}).items():
            if isinstance(name, str) and isinstance(contents, str) and FILE_NAME.match(name):  # never outside the folder
                (Path(folder) / name).write_text(contents, encoding="utf-8")
        if runner is JS_RUNNER:
            (Path(folder) / "main.js").write_text(code, encoding="utf-8")
        try:
            done = subprocess.run(
                command,
                input=stdin if stdin is not None else "",
                capture_output=True,
                text=True,
                timeout=RUN_TIMEOUT_SECONDS,
                cwd=folder,
                env=env,
            )
        except subprocess.TimeoutExpired:
            return -1, "", f"timed out after {RUN_TIMEOUT_SECONDS}s"
    return done.returncode, done.stdout, done.stderr


def run_code(
    runner: list[str],
    code: str,
    stdin: str | None,
    files: dict | None = None,
    where: str = "",
    report: "Report | None" = None,
    seed: int | None = None,
) -> tuple[int, str, str]:
    """Like run_once, but code using random or sets runs several times and must behave the same each time."""
    result = run_once(runner, code, stdin, files, seed)
    unsteady = JS_UNSTEADY if runner is JS_RUNNER else UNSTEADY
    if report is not None and unsteady.search(code):
        for _ in range(REPEAT_RUNS - 1):
            again = run_once(runner, code, stdin, files, seed)
            if again[:2] != result[:2]:
                report.error(
                    where,
                    "printed different things on different runs (random, or a set's order): print only what never changes",
                )
                break
    return result


def error_name(stderr: str) -> str:
    """The error's name, e.g. 'NameError': from js_prelude.cjs's report, or the last line of a Python traceback."""
    mark = JS_ERROR_MARK.findall(stderr)
    if mark:
        return mark[-1].strip()
    browser = JS_BROWSER_MARK.findall(stderr)
    if browser:  # not an error at all, but what the pretend browser couldn't do (it says what)
        return browser[-1].strip()
    lines = [line for line in stderr.strip().splitlines() if line.strip()]
    if not lines:
        return ""
    return lines[-1].split(":", 1)[0].strip()


def last_error_line(stderr: str, status: int) -> str:
    """One line saying how code crashed, for messages."""
    browser = JS_BROWSER_MARK.findall(stderr)
    if browser:
        return browser[-1].strip()
    name = error_name(stderr)
    if JS_ERROR_MARK.search(stderr):
        return name
    return stderr.strip().splitlines()[-1] if stderr.strip() else "exit " + str(status)


def language(runner: list[str]) -> str:
    """Who printed it, for messages."""
    return "Node" if runner is JS_RUNNER else "Python"


def node_path() -> str | None:
    return shutil.which("node")


def node_status() -> tuple[str, str] | None:
    """A problem to report about the Node that runs JavaScript cards, else None."""
    node = node_path()
    if node is None:
        return ("error", f"Node isn't installed, so JavaScript cards can't be checked: install Node {NODE_MAJOR}")
    try:
        version = subprocess.run([node, "--version"], capture_output=True, text=True, timeout=10).stdout.strip()
    except (OSError, subprocess.TimeoutExpired):
        return ("error", "couldn't run node --version")
    major = version.lstrip("v").split(".")[0]
    if major != str(NODE_MAJOR):
        msg = (f"JavaScript cards are checked on Node {NODE_MAJOR}, but this is Node {version}: "
               "console.log may format some values differently")
        return ("error", msg) if os.environ.get("CI") else ("warn", msg)
    return None


def page_after(stderr: str) -> str | None:
    """A browser card's page after its run, as scripts/js_browser.cjs wrote it."""
    found = JS_PAGE_MARK.findall(stderr)
    return json.loads(found[-1]) if found else None


def reader_input(card: dict) -> str | None:
    """What the reader does while the code runs: typing for input() (stdin), or a browser card's
    clicks and typing (actions), which reach scripts/js_browser.cjs the same way."""
    if "stdin" in card:
        return card["stdin"]
    if isinstance(card.get("actions"), list):
        return json.dumps(card["actions"])
    return None


def printed(stdout: str) -> str:
    """What the user sees: the printed text without the final newline."""
    return stdout[:-1] if stdout.endswith("\n") else stdout


# Runs a card's code saved as main.py, the way a learner runs a file, so Python's traceback quotes the
# code's own lines. The usual preludes (typed input, seed, imports) still apply around it.
TRACEBACK_WRAPPER = (
    "import builtins as _bi\n"
    "_src = open('main.py', encoding='utf-8').read()\n"
    "exec(compile(_src, 'main.py', 'exec'), {'__name__': '__main__', '__builtins__': _bi})\n"
)
CARET_LINE = re.compile(r"^\s*[\^~]+\s*$")
FRAME_LINE = re.compile(r'^  File "([^"]+)"(.*)$')


def clean_traceback(stderr: str) -> str:
    """A traceback as a learner sees it after `python main.py`: no frames from the checker's own wrapper,
    plain file names instead of temporary folders, and no ^^^ markers under runtime errors (they shift
    between Python versions). A SyntaxError keeps its marker, which points at the spot."""
    lines = stderr.rstrip("\n").split("\n")
    syntax = bool(lines) and lines[-1].split(":", 1)[0].strip() in {"SyntaxError", "IndentationError", "TabError"}
    out: list[str] = []
    skipping = False
    for line in lines:
        frame = FRAME_LINE.match(line)
        if frame:
            path = frame.group(1)
            skipping = path.startswith("<")
            if not skipping:
                out.append(f'  File "{Path(path).name}"{frame.group(2)}')
            continue
        if line.startswith("    ") and skipping:
            continue
        skipping = False
        if CARET_LINE.match(line) and not syntax:
            continue
        out.append(line)
    if syntax and not any(", in " in line for line in out if FRAME_LINE.match(line)):
        out = [line for line in out if line != "Traceback (most recent call last):"]
    return "\n".join(out)


# Node's crash report names files by where they are; a card's folder is a temporary card-… one.
CARD_FOLDER = re.compile(r"(?:file://)?(?:/[^/\s()]+)*/card-[^/\s()]+/")
NODE_OWN_FRAME = re.compile(r"^\s+at (?:.*\()?node:")
NODE_VERSION_LINE = re.compile(r"^Node\.js v[0-9.]+$")


def clean_node_says(stderr: str) -> str:
    """What Node prints as code crashes, as a learner sees it after `node main.js`: plain file names,
    and none of Node's own frames (node:internal/…) or its closing version line, which change with Node."""
    out: list[str] = []
    for line in stderr.rstrip("\n").split("\n"):
        if NODE_OWN_FRAME.match(line) or NODE_VERSION_LINE.match(line):
            # The last frame opens the braces of an error's extra fields ({ code: … }): keep them whole.
            if line.endswith(" {") and out:
                out[-1] += " {"
            continue
        out.append(CARD_FOLDER.sub("", line))
    return "\n".join(out).strip("\n")


def card_traceback(runner: list[str], card: dict, code: str) -> str:
    """The cleaned traceback of a card's code, or '' if it runs without crashing."""
    if runner is JS_RUNNER:
        status, _, stderr = run_once(runner, code, reader_input(card), card.get("files"), card.get("seed"), plain_crash=True)
        return clean_node_says(stderr) if status not in (0, -1) else ""
    files = dict(card.get("files") or {})
    files["main.py"] = code
    status, _, stderr = run_once(runner, TRACEBACK_WRAPPER, reader_input(card), files, card.get("seed"))
    return clean_traceback(stderr) if status != 0 else ""


def check_fields(card: dict, where: str, topic_ids: set[str], report: Report) -> None:
    ctype = card.get("type")
    if ctype not in CARD_TYPES:
        report.error(where, f"type must be one of {sorted(CARD_TYPES)}, got {ctype!r}")
        return

    required = COMMON_REQUIRED | REQUIRED_BY_TYPE[ctype]
    for field in sorted(required - card.keys()):
        report.error(where, f"missing field '{field}' (needed for {ctype} cards)")
    for field in sorted(card.keys() - COMMON_REQUIRED - OPTIONAL_FIELDS):
        report.error(where, f"unknown field '{field}' (typo?)")

    for field in ("id", "topic", "hook", "body", "code", "output", "answer", "explanation", "error", "stdin", "note", "proof", "fix", "series", "setup", "quirk"):
        if field in card and not isinstance(card[field], str):
            report.error(where, f"'{field}' must be text")
    if not isinstance(card.get("level"), int) or isinstance(card.get("level"), bool) or card.get("level", 0) < 1:
        report.error(where, "'level' must be a whole number, 1 or more")
    if card.get("topic") not in topic_ids:
        report.error(where, f"topic {card.get('topic')!r} isn't in pack.json")

    hook = card.get("hook", "")
    if isinstance(hook, str):
        if not hook.strip():
            report.error(where, "hook is empty")
        elif word_count(hook) > HOOK_MAX_WORDS:
            report.error(where, f"hook has {word_count(hook)} words (max {HOOK_MAX_WORDS})")

    body = card.get("body")
    if isinstance(body, str):
        words = word_count(body)
        if words > BODY_MAX_WORDS:
            report.error(where, f"body has {words} words (max {BODY_MAX_WORDS})")
        elif words > BODY_WARN_WORDS:
            report.warn(where, f"body has {words} words (aim for {BODY_WARN_WORDS} or fewer)")

    explanation = card.get("explanation")
    if isinstance(explanation, str) and word_count(explanation) > EXPLANATION_MAX_WORDS:
        report.error(where, f"explanation has {word_count(explanation)} words (max {EXPLANATION_MAX_WORDS})")

    code = card.get("code")
    if isinstance(code, str):
        lines = code.split("\n")
        # A try-it card shows a whole program to type out, so it may run longer.
        max_lines = TRY_IT_MAX_LINES if "try-it" in (card.get("tags") or []) else CODE_MAX_LINES
        if len(lines) > max_lines:
            report.error(where, f"code has {len(lines)} lines (max {max_lines})")
        for n, line in enumerate(lines, 1):
            if len(line) > CODE_WARN_LINE_CHARS:
                report.warn(where, f"code line {n} is {len(line)} characters; it may scroll sideways on a phone")

    if "options" in card:
        options = card["options"]
        if not isinstance(options, list) or not all(isinstance(o, str) for o in options):
            report.error(where, "'options' must be a list of text")
        else:
            if not 2 <= len(options) <= 4:
                report.error(where, f"needs 2 to 4 options, has {len(options)}")
            if len(set(options)) != len(options):
                report.error(where, "two options are the same")
            for o in options:
                if not o.strip():
                    report.error(where, "an option is empty")
                if len(o) > MAX_OPTION_CHARS:
                    report.error(where, f"option is too long ({len(o)} chars): {o!r}")
            if "answer" in card and card["answer"] not in options:
                report.error(where, f"answer {card['answer']!r} isn't one of the options")

    if "tags" in card:
        tags = card["tags"]
        if not isinstance(tags, list) or not all(isinstance(t, str) for t in tags):
            report.error(where, "'tags' must be a list of text")
        else:
            for t in tags:
                if t not in ALLOWED_TAGS:
                    report.error(where, f"unknown tag {t!r} (known: {sorted(ALLOWED_TAGS)})")

    if ctype == "truefalse":
        if "options" in card:
            report.error(where, "true/false cards have no 'options': the choices are always True and False")
        if card.get("answer") not in ("True", "False"):
            report.error(where, f"answer must be \"True\" or \"False\", got {card.get('answer')!r}")
    elif "proof" in card:
        report.error(where, "'proof' is only for true/false cards")
    if "mood" in card and card["mood"] not in MOODS:
        report.error(where, f"unknown mood {card['mood']!r} (known: {sorted(MOODS)})")
    if "doodle" in card and card["doodle"] not in DOODLES:
        report.error(where, f"unknown doodle {card['doodle']!r} (known: {sorted(DOODLES)})")
    quirk = card.get("quirk")
    if isinstance(quirk, str) and word_count(quirk) > QUIRK_MAX_WORDS:
        report.error(where, f"quirk has {word_count(quirk)} words (max {QUIRK_MAX_WORDS})")
    note = card.get("note")
    if isinstance(note, str) and word_count(note) > NOTE_MAX_WORDS:
        report.error(where, f"note has {word_count(note)} words (max {NOTE_MAX_WORDS}): it's a scribble in the margin")

    if ctype == "bug":
        for field in ("options", "answer"):
            if field in card:
                report.error(where, f"bug cards have no '{field}': the answer is the line that changed in 'fix'")
        if not any(field in card for field in ("error", "output", "pytest", "mypy", "chart")):
            report.error(where, "a bug card needs 'error' (how it crashes), 'output' (what it wrongly prints, \"\" for nothing), 'pytest' (the tests it fails), 'mypy' (what the type checker says) or 'chart' (the wrong chart it draws)")
        code, fix = card.get("code"), card.get("fix")
        if isinstance(code, str) and isinstance(fix, str):
            code_lines, fix_lines = code.split("\n"), fix.split("\n")
            if len(code_lines) != len(fix_lines):
                report.error(where, "'fix' must have the same number of lines as 'code'")
            else:
                changed = [n for n, (a, b) in enumerate(zip(code_lines, fix_lines), 1) if a != b]
                if len(changed) != 1:
                    report.error(where, f"'fix' must change exactly one line of 'code', it changes {len(changed)}")
    elif "fix" in card:
        report.error(where, "'fix' is only for bug cards")

    if ctype == "predict" and "error" in card and card.get("answer") != "Error":
        report.error(where, "this code is meant to crash, so the answer must be \"Error\"")
    if ctype in ("fact", "quiz") and "output" in card and "code" not in card:
        report.error(where, "'output' without 'code'")
    if "stdin" in card and "code" not in card:
        report.error(where, "'stdin' without 'code'")

    if ctype == "order":
        for field in ("options", "answer"):
            if field in card:
                report.error(where, f"order cards have no '{field}': the answer is `code`, in the right order")
        code = card.get("code")
        if isinstance(code, str):
            lines = code.split("\n")
            if not 3 <= len(lines) <= CODE_MAX_LINES:
                report.error(where, f"an order card needs 3 to {CODE_MAX_LINES} lines to put in order, has {len(lines)}")
            if any(not line.strip() for line in lines):
                report.error(where, "an order card can't have blank lines: each line becomes a tile to tap")
            if len(set(lines)) == 1:
                report.error(where, "all the lines are the same, so there's nothing to put in order")
        if "error" in card:
            report.error(where, "an order card's program must run: its reward is seeing what it prints")

    if ctype == "trace":
        tracecheck.check_fields(card, where, report)
    else:
        for field in sorted(TRACE_ONLY_FIELDS & card.keys()):
            report.error(where, f"'{field}' is only for trace cards")

    for field in ("code", "fix", "proof"):
        if isinstance(card.get(field), str) and TIMING.search(card[field]):
            report.error(where, f"'{field}' imports time or timeit: timings change from run to run, so count steps instead")
    for name, contents in (card.get("files") or {}).items() if isinstance(card.get("files"), dict) else []:
        if isinstance(contents, str) and str(name).endswith(".py") and TIMING.search(contents):
            report.error(where, f"{name} imports time or timeit: timings change from run to run, so count steps instead")
    if ctype == "pick":
        if "options" in card:
            report.error(where, "pick cards have no 'options': the choices are the two snippets, A (`code`) and B (`alt`)")
        if card.get("answer") not in ("A", "B"):
            report.error(where, f"a pick card's answer is \"A\" (`code`) or \"B\" (`alt`), got {card.get('answer')!r}")
        alt, code = card.get("alt"), card.get("code")
        if not isinstance(alt, str) or not alt.strip():
            report.error(where, "'alt' (snippet B) must be code, as text")
        else:
            if alt == code:
                report.error(where, "snippets A and B are the same")
            alt_lines = alt.split("\n")
            if len(alt_lines) > CODE_MAX_LINES:
                report.error(where, f"alt has {len(alt_lines)} lines (max {CODE_MAX_LINES})")
            for n, line in enumerate(alt_lines, 1):
                if len(line) > CODE_WARN_LINE_CHARS:
                    report.warn(where, f"alt line {n} is {len(line)} characters; it may scroll sideways on a phone")
            if isinstance(code, str) and max(len(code.split("\n")), len(alt_lines)) > PICK_WARN_LINES:
                report.warn(where, f"a pick card shows two snippets: keep each to {PICK_WARN_LINES} lines so both fit")
        rule, judgement = card.get("rule"), card.get("judgement")
        if ("rule" in card) == ("judgement" in card):
            report.error(where, "a pick card names the style 'rule' ruff checks (e.g. \"N802\"), or says \"judgement\": true, not both")
        if "rule" in card and (not isinstance(rule, str) or not RULE_CODE.match(rule)):
            report.error(where, f"'rule' must be a ruff rule code like \"E225\" or \"N802\", got {rule!r}")
        if "judgement" in card and judgement is not True:
            report.error(where, "'judgement' can only be true (leave it out otherwise)")
        for field in ("error", "traceback", "fix"):
            if field in card:
                report.error(where, f"pick cards have no '{field}': both snippets must run and print the same")
    else:
        for field in ("alt", "rule", "judgement"):
            if field in card:
                report.error(where, f"'{field}' is only for pick cards")

    if ctype == "cover":
        for field in ("code", "options", "answer", "explanation", "series"):
            if field in card:
                report.error(where, f"cover cards have no '{field}': a picture, a title and a line of text")
    elif "image" in card:
        report.error(where, "'image' is only for cover cards")

    if "added" in card:
        added = card["added"]
        n_lines = len(card["code"].split("\n")) if isinstance(card.get("code"), str) else 0
        if "series" not in card:
            report.error(where, "'added' (the lines new in this part) is only for series parts")
        if ctype == "bug" or not n_lines:
            report.error(where, "'added' needs 'code' (and isn't for bug cards)")
        elif not isinstance(added, list) or not added or not all(isinstance(n, int) and not isinstance(n, bool) for n in added):
            report.error(where, "'added' must be a list of line numbers, e.g. [3, 4]")
        elif len(set(added)) != len(added) or any(not 1 <= n <= n_lines for n in added):
            report.error(where, f"'added' must list different line numbers from 1 to {n_lines}")
        elif len(added) == n_lines:
            report.error(where, "'added' marks every line; leave it out when the whole code is new")

    if "traceback" in card:
        tb = card["traceback"]
        if not isinstance(tb, str) or not tb.strip():
            report.error(where, "'traceback' must be the error message the language prints, as text")
        elif not isinstance(card.get("code"), str) or not card.get("error"):
            report.error(where, "'traceback' needs 'code' and the 'error' it ends in")
        elif not any(CONSOLE_UNCAUGHT.sub("", line).startswith(str(card["error"])) for line in tb.split("\n")):
            # Python ends with the error line; Node puts it above the "at …" lines saying where it happened;
            # a browser's console starts it with "Uncaught".
            report.error(where, f"'traceback' must hold the {card['error']} line")
        if ctype in {"order", "cover", "fact"}:
            report.error(where, f"a {ctype} card can't show a traceback")
        if "main.py" in (card.get("files") or {}):
            report.error(where, "a card's code is main.py, so a file can't take that name")

    if "before" in card:
        before, code = card["before"], card.get("code")
        if ctype != "syntax" or not isinstance(code, str):
            report.error(where, "'before' (the code before a refactor) is only for syntax cards with code")
        elif not isinstance(before, str) or not before.strip():
            report.error(where, "'before' must be code, as text")
        else:
            if before == code:
                report.error(where, "'before' is the same as 'code': a refactor changes how the code reads")
            n_before = len(before.split("\n"))
            if n_before > CODE_MAX_LINES:
                report.error(where, f"before has {n_before} lines (max {CODE_MAX_LINES})")
            if n_before + len(code.split("\n")) > REFACTOR_WARN_LINES:
                report.warn(where, f"before and after together run to more than {REFACTOR_WARN_LINES} lines: the card may not fit a phone")
            for n, line in enumerate(before.split("\n"), 1):
                if len(line) > CODE_WARN_LINE_CHARS:
                    report.warn(where, f"before line {n} is {len(line)} characters; it may scroll sideways on a phone")
            if "error" in card:
                report.error(where, "a refactor card's code must run: both versions print the same")

    if "pytest" in card:
        summary = card["pytest"]
        tests = [n for n in (card.get("files") or {}) if isinstance(n, str) and n.startswith("test_") and n.endswith(".py")]
        if ctype not in PYTEST_TYPES:
            report.error(where, f"'pytest' is for {', '.join(sorted(PYTEST_TYPES))} cards")
        if not isinstance(summary, str) or not summary.strip():
            report.error(where, "'pytest' must be pytest's report, as text, e.g. \"2 passed\"")
        if not tests:
            report.error(where, "'pytest' needs a test file in 'files', named test_something.py")
        if not isinstance(card.get("code"), str):
            report.error(where, "'pytest' needs 'code': the code the tests check, which they import as main")
        if "error" in card or "traceback" in card:
            report.error(where, "a card's code can't crash and also be tested: leave out 'error' and 'traceback'")
        if ctype == "predict" and isinstance(summary, str) and card.get("answer") != summary.strip().split("\n")[-1]:
            report.error(where, "a predict card with 'pytest' asks what pytest reports: its answer is the summary line")
    if "mypy" in card:
        said = card["mypy"]
        if ctype not in MYPY_TYPES:
            report.error(where, f"'mypy' is for {', '.join(sorted(MYPY_TYPES))} cards")
        if not isinstance(said, str) or not MYPY_SUMMARY.match(said.strip().split("\n")[-1]):
            report.error(where, "'mypy' must be mypy's report, ending in its summary line (\"Success: no issues found in 1 source file\" or \"Found 1 error in 1 file (checked 1 source file)\")")
        if not isinstance(card.get("code"), str):
            report.error(where, "'mypy' needs 'code': the code mypy checks, as main.py")
        if "pytest" in card:
            report.error(where, "a card shows one tool's report: 'pytest' or 'mypy', not both")
    stamp = card.get("version")
    library_stamp = LIBRARY_STAMP.match(stamp) if isinstance(stamp, str) else None
    if library_stamp:
        library = next(k for k, v in LIBRARIES.items() if v == library_stamp.group(1))
        have = installed_version(library)
        if library not in card_libraries(card):
            report.error(where, f"'version' stamps {library_stamp.group(1)}, but the card's code doesn't import {library}")
        elif have is not None and ".".join(have.split(".")[:2]) != library_stamp.group(2):
            report.error(where, f"this card is stamped {stamp}, but the checker has {library_stamp.group(1)} {have}: recheck its output and restamp it")
    elif "version" in card and (not isinstance(stamp, str) or not VERSION_STAMP.match(stamp)):
        report.error(where, "'version' must be the version the card was checked on, like \"3.13\" (Python) or \"pandas 3.1\" (a library)")
    elif isinstance(stamp, str) and stamp != RUNNING_VERSION:
        report.error(where, f"this card is stamped Python {stamp}, but the checker runs Python {RUNNING_VERSION}: recheck its output and restamp it")
    bound = [field for field in ("code", "fix", "proof", "alt", "before") if isinstance(card.get(field), str) and VERSION_BOUND.search(card[field])]
    if bound and (not isinstance(stamp, str) or not VERSION_STAMP.match(stamp)):
        report.error(where, f"its {bound[0]} prints something that changes between Python versions (sizes, reference counts, bytecode): add \"version\": \"{RUNNING_VERSION}\"")
    if "version" in card and not library_stamp and not bound and not isinstance(card.get("code"), str):
        report.error(where, "'version' stamps a card whose code depends on the version, but this card has no code")
    if "memory" in card:
        picture = card["memory"]
        if ctype not in MEMORY_TYPES:
            report.error(where, f"'memory' is for {', '.join(sorted(MEMORY_TYPES))} cards")
        if not isinstance(card.get("code"), str):
            report.error(where, "'memory' needs 'code': the picture is what memory holds when the code ends")
        names = picture.get("names") if isinstance(picture, dict) else None
        objects = picture.get("objects") if isinstance(picture, dict) else None
        if not isinstance(names, dict) or not names or not isinstance(objects, list):
            report.error(where, "'memory' must be {\"names\": {...}, \"objects\": [...]}: copy it from --show")
        else:
            if len(names) > MEMORY_MAX_NAMES:
                report.error(where, f"'memory' draws {len(names)} names (max {MEMORY_MAX_NAMES}): name fewer in it")
            if len(objects) > MEMORY_MAX_OBJECTS:
                report.error(where, f"'memory' draws {len(objects)} objects (max {MEMORY_MAX_OBJECTS}): use smaller data")
            for box in objects:
                items = box.get("items") if isinstance(box, dict) else None
                if isinstance(items, list):
                    if len(items) > MEMORY_MAX_ITEMS:
                        report.error(where, f"a {box.get('type')} in 'memory' holds {len(items)} items (max {MEMORY_MAX_ITEMS})")
                    for item in items:
                        if isinstance(item, str) and len(item) > MEMORY_WARN_ITEM_CHARS:
                            report.warn(where, f"memory cell {item!r} is {len(item)} characters (aim for {MEMORY_WARN_ITEM_CHARS} or fewer)")
    if "chart" in card:
        chartcheck.check_fields(card, where, report)
    if "main.py" in (card.get("files") or {}) and "traceback" not in card:
        report.error(where, "a card's code is saved as main.py, so a file can't take that name")

    if "seed" in card:
        seed = card["seed"]
        if ctype != "syntax" or not isinstance(card.get("code"), str) or "random" not in card["code"]:
            report.error(where, "'seed' is only for syntax cards whose code uses random (one sample run)")
        if not isinstance(seed, int) or isinstance(seed, bool):
            report.error(where, "'seed' must be a whole number")

    if "files" in card:
        files = card["files"]
        if "code" not in card and "proof" not in card:
            report.error(where, "'files' without 'code'")
        if not isinstance(files, dict) or not files or not all(isinstance(k, str) and isinstance(v, str) for k, v in files.items()):
            report.error(where, "'files' must map file names to their text, e.g. {\"notes.txt\": \"chai\\nsamosa\\n\"}")
        else:
            if len(files) > MAX_FILES:
                report.error(where, f"at most {MAX_FILES} files fit on a card")
            for name, contents in files.items():
                if not FILE_NAME.match(name):
                    report.error(where, f"file name {name!r} must be a plain name like notes.txt (no folders)")
                elif name.endswith(".py") and not name[:-3].isidentifier():
                    report.error(where, f"{name} can't be imported: a module's name needs letters, digits and _ only")
                lines = contents.rstrip("\n").split("\n")
                limit = PY_FILE_MAX_LINES if name.endswith(".py") else FILE_MAX_LINES
                if len(lines) > limit:
                    report.error(where, f"{name} has {len(lines)} lines (max {limit})")
                for n, line in enumerate(lines, 1):
                    if len(line) > CODE_WARN_LINE_CHARS:
                        report.warn(where, f"{name} line {n} is {len(line)} characters; it may scroll sideways on a phone")


def order_swaps(lines: list[str]) -> list[tuple[str, str, list[str]]]:
    """Other orders an order card's lines could be tapped in that are easy to land on: every two neighbouring
    lines swapped, and every two neighbouring blocks (a line with the indented lines under it, like two
    whole functions) swapped. Each comes as (what moved, what it swapped with, the new order)."""
    out = []
    for i in range(len(lines) - 1):
        if lines[i] != lines[i + 1]:
            out.append((f"lines {i + 1}", f"{i + 2}", lines[:i] + [lines[i + 1], lines[i]] + lines[i + 2 :]))

    def indent(line: str) -> int:
        return len(line) - len(line.lstrip(" "))

    def block_end(start: int) -> int:
        end = start + 1
        while end < len(lines) and indent(lines[end]) > indent(lines[start]):
            end += 1
        # A block's closing bracket, like a JavaScript function's `}`, belongs to it.
        if end > start + 1 and end < len(lines) and indent(lines[end]) == indent(lines[start]) \
                and lines[end].lstrip()[:1] in ("}", ")", "]"):
            end += 1
        return end

    for a in range(len(lines)):
        b = block_end(a)
        if b >= len(lines) or indent(lines[b]) != indent(lines[a]):
            continue
        c = block_end(b)
        if b - a == 1 and c - b == 1:
            continue  # two single lines: already tried above
        out.append(
            (f"the block at line {a + 1}", f"the block at line {b + 1}", lines[:a] + lines[b:c] + lines[a:b] + lines[c:])
        )
    return out


def check_proof(card: dict, where: str, runner: list[str], report: Report) -> None:
    """A true/false card's hidden proof must print the card's answer."""
    proof = card.get("proof")
    if not isinstance(proof, str):
        return
    status, stdout, stderr = run_code(runner, proof, None, card.get("files"), f"{where} (proof)", report)
    # JavaScript prints its booleans in lower case.
    answer = card.get("answer")
    expected = answer.lower() if runner is JS_RUNNER and isinstance(answer, str) else answer
    if status != 0:
        report.error(where, f"proof crashed: {last_error_line(stderr, status)}")
    elif printed(stdout) != expected:
        report.error(where, f"proof printed {printed(stdout)!r}, but the card's answer is {card.get('answer')!r}")


_RUFF: list[str] | None = None


def ruff_command() -> list[str] | None:
    """How to run ruff (pinned in requirements-dev.txt), or None if it isn't installed."""
    global _RUFF
    if _RUFF is None:
        found = subprocess.run([sys.executable, "-m", "ruff", "--version"], capture_output=True, text=True)
        _RUFF = [sys.executable, "-m", "ruff"] if found.returncode == 0 else []
    return _RUFF or None


def ruff_findings(code: str, select: list[str], ignore: list[str]) -> list[tuple[str, str]]:
    """(rule code, message) for each problem ruff finds in the code, saved as main.py."""
    ruff = ruff_command()
    assert ruff is not None
    with tempfile.TemporaryDirectory(prefix="lint-") as folder:
        path = Path(folder) / "main.py"
        path.write_text(code + "\n", encoding="utf-8")
        cmd = [*ruff, "check", "--isolated", "--preview", "--no-cache", "--output-format", "json",
               "--select", ",".join(select)]
        if ignore:
            cmd += ["--ignore", ",".join(ignore)]
        done = subprocess.run([*cmd, str(path)], capture_output=True, text=True, cwd=folder)
    if done.returncode not in (0, 1):
        raise RuntimeError(done.stderr.strip() or f"ruff exited with {done.returncode}")
    return [(f.get("code") or "", f.get("message", "")) for f in json.loads(done.stdout or "[]")]


def check_pick(card: dict, where: str, runner: list[str], report: Report, show: bool) -> None:
    """Both snippets must run and print the same; the better one must be clean, and a named rule
    must really catch the worse one."""
    code, alt, answer = card.get("code"), card.get("alt"), card.get("answer")
    if not (isinstance(code, str) and isinstance(alt, str) and answer in ("A", "B")):
        return
    status, stdout, stderr = run_code(runner, alt, reader_input(card), card.get("files"), f"{where} (B)", report)
    if show:
        print(f"--- {where} (B)\n{printed(stdout)}")
    if status != 0:
        last = stderr.strip().splitlines()[-1] if stderr.strip() else "exit " + str(status)
        report.error(where, f"snippet B (alt) crashed: {last}")
    a_status, a_out, _ = run_code(runner, code, reader_input(card), card.get("files"))
    if status == 0 and a_status == 0 and printed(a_out) != printed(stdout):
        report.error(where, f"A prints {printed(a_out)!r} but B prints {printed(stdout)!r}: a pick is about reading, so both must print the same")

    ruff = ruff_command()
    if ruff is None:
        report.error(where, "ruff isn't installed, so this pick card can't be checked: pip install -r requirements-dev.txt")
        return
    better, worse = (code, alt) if answer == "A" else (alt, code)
    rule = card.get("rule") if isinstance(card.get("rule"), str) else None
    select = RUFF_SELECT + ([rule] if rule else [])
    ignore = [i for i in RUFF_IGNORE if not (rule and rule.startswith(i))]
    try:
        problems = ruff_findings(better, select, ignore)
        if problems:
            listed = "; ".join(f"{c} {m}" for c, m in problems)
            report.error(where, f"ruff finds problems in the better snippet ({answer}): {listed}")
        if rule:
            caught = ruff_findings(worse, [rule], [])
            if not any(c == rule for c, _ in caught):
                report.error(where, f"ruff's {rule} doesn't flag the worse snippet, so the card can't claim that rule")
    except (RuntimeError, json.JSONDecodeError) as exc:
        report.error(where, f"ruff failed: {exc}")


PYTEST_TIME = re.compile(r" in [0-9.]+s( \([0-9:]+\))?$")


def card_pytest(card: dict, code: str) -> str:
    """What pytest reports for a card's tests: the FAILED/ERROR lines, then the summary line (timing removed).
    The card's code is saved as main.py beside its files, so a test imports it with `from main import ...`."""
    files = dict(card.get("files") or {})
    files["main.py"] = code
    with tempfile.TemporaryDirectory(prefix="tests-") as folder:
        for name, contents in files.items():
            if isinstance(name, str) and isinstance(contents, str) and FILE_NAME.match(name):
                (Path(folder) / name).write_text(contents, encoding="utf-8")
        try:
            done = subprocess.run(
                [sys.executable, "-I", "-m", "pytest", "-q", "-p", "no:cacheprovider", "--color=no", folder],
                capture_output=True, text=True, timeout=RUN_TIMEOUT_SECONDS * 4, cwd=folder,
            )
        except subprocess.TimeoutExpired:
            return "pytest timed out"
    lines = [line.rstrip() for line in done.stdout.splitlines()]
    if done.returncode in (4, 5) or not lines:
        return (done.stdout + done.stderr).strip() or f"pytest exited with {done.returncode}"
    kept = [line for line in lines if line.startswith(("FAILED ", "ERROR "))]
    summary = PYTEST_TIME.sub("", lines[-1].strip("= "))
    return "\n".join([*kept, summary])


_PYTEST: bool | None = None


def pytest_installed() -> bool:
    global _PYTEST
    if _PYTEST is None:
        _PYTEST = subprocess.run([sys.executable, "-I", "-m", "pytest", "--version"], capture_output=True).returncode == 0
    return _PYTEST


def check_tests(card: dict, where: str, report: Report, show: bool) -> None:
    """Cards with `pytest`: pytest's report on the card's tests must read exactly as the card says.
    On a bug card that report is the broken code's, and the fix must pass every test."""
    code, expected = card.get("code"), card.get("pytest")
    if not isinstance(code, str) or not isinstance(expected, str):
        return
    if not pytest_installed():
        report.error(where, "pytest isn't installed, so this card's tests can't be run: pip install -r requirements-dev.txt")
        return
    real = card_pytest(card, code)
    if show:
        print(f"[pytest]\n{real}")
    if real != expected.strip():
        report.error(where, f"pytest reports something else:\n{real}")
    fix = card.get("fix")
    if card.get("type") == "bug" and isinstance(fix, str):
        if "failed" not in real and "error" not in real:
            report.error(where, "the broken code passes every test, so the tests don't catch this bug")
        fixed = card_pytest(card, fix)
        if show:
            print(f"[pytest, fixed]\n{fixed}")
        if "failed" in fixed or "error" in fixed or "passed" not in fixed:
            report.error(where, f"with the fix, the tests should all pass, but pytest says: {fixed.splitlines()[-1]}")


def card_mypy(card: dict, code: str) -> str:
    """What mypy (pinned in requirements-dev.txt) says about a card's code, saved as main.py beside its files.
    No config file and no cache, so every run starts from nothing."""
    files = dict(card.get("files") or {})
    files["main.py"] = code
    with tempfile.TemporaryDirectory(prefix="types-") as folder:
        for name, contents in files.items():
            if isinstance(name, str) and isinstance(contents, str) and FILE_NAME.match(name):
                (Path(folder) / name).write_text(contents, encoding="utf-8")
        try:
            done = subprocess.run(
                [sys.executable, "-I", "-m", "mypy", "--no-color-output", "--cache-dir=/dev/null", "--config-file=", "main.py"],
                capture_output=True, text=True, timeout=RUN_TIMEOUT_SECONDS * 6, cwd=folder,
            )
        except subprocess.TimeoutExpired:
            return "mypy timed out"
    return "\n".join(line.rstrip() for line in (done.stdout + done.stderr).strip().splitlines())


_MYPY: bool | None = None


def mypy_installed() -> bool:
    global _MYPY
    if _MYPY is None:
        _MYPY = subprocess.run([sys.executable, "-I", "-m", "mypy", "--version"], capture_output=True).returncode == 0
    return _MYPY


def check_types(card: dict, where: str, report: Report, show: bool) -> None:
    """Cards with `mypy`: the type checker's report on the card's code must read exactly as the card says.
    On a bug card that report is the broken code's: it must find an error, and the fix must have none."""
    code, expected = card.get("code"), card.get("mypy")
    if not isinstance(code, str) or not isinstance(expected, str):
        return
    if not mypy_installed():
        report.error(where, "mypy isn't installed, so this card's types can't be checked: pip install -r requirements-dev.txt")
        return
    real = card_mypy(card, code)
    if show:
        print(f"[mypy]\n{real}")
    if real != expected.strip():
        report.error(where, f"mypy says something else:\n{real}")
    fix = card.get("fix")
    if card.get("type") == "bug" and isinstance(fix, str):
        if real.startswith("Success"):
            report.error(where, "mypy finds nothing wrong with the broken code, so it can't be the symptom")
        fixed = card_mypy(card, fix)
        if show:
            print(f"[mypy, fixed]\n{fixed}")
        if not fixed.startswith("Success"):
            report.error(where, f"with the fix, mypy should find nothing, but it says: {fixed.splitlines()[-1] if fixed else fixed}")


# Runs a card's code saved as main.py, then describes what its names point at, as a picture of memory:
# each name, and each object the names reach. Objects are numbered in the order they're found, never by
# address. Numbers, text, True/False and None inside a container are written in its box; everything else
# gets its own box, and a container holds "#2" for "an arrow to object 2".
MEMORY_WRAPPER = r"""
import builtins as _bi, json as _json, sys as _sys, types as _types
_g = {'__name__': '__main__', '__builtins__': _bi}
try:
    exec(compile(open('main.py', encoding='utf-8').read(), 'main.py', 'exec'), _g)
except BaseException:
    import traceback as _tb
    _tb.print_exc()
finally:
    _sys.stdout.flush()
    _INLINE = (int, float, complex, str, bytes, bool, type(None))
    _num, _objs, _queue = {}, [], []
    def _ref(o):
        if id(o) not in _num:
            _num[id(o)] = len(_objs) + 1
            _objs.append(None)
            _queue.append(o)
        return '#' + str(_num[id(o)])
    def _item(o):
        return repr(o) if isinstance(o, _INLINE) else _ref(o)
    def _box(o):
        kind = type(o).__name__
        if isinstance(o, _INLINE):
            return {'type': kind, 'value': repr(o)}
        if isinstance(o, (list, tuple)):
            return {'type': kind, 'items': [_item(v) for v in o]}
        if isinstance(o, (set, frozenset)):
            return {'type': kind, 'items': sorted(_item(v) for v in o)}
        if isinstance(o, dict):
            return {'type': kind, 'items': [repr(k) + ': ' + _item(v) for k, v in o.items()]}
        if isinstance(o, (_types.FunctionType, _types.BuiltinFunctionType)):
            return {'type': 'function', 'value': o.__name__}
        if hasattr(o, '__dict__') and not isinstance(o, type):
            return {'type': kind, 'items': [k + ': ' + _item(v) for k, v in vars(o).items()]}
        text = repr(o)
        return {'type': kind, 'value': '' if ' at 0x' in text or len(text) > 30 else text}
    _names = {}
    for _k, _v in list(_g.items()):
        if _k.startswith('_') or isinstance(_v, _types.ModuleType):
            continue
        if isinstance(_v, (type, _types.FunctionType)) and getattr(_v, '__name__', None) == _k:
            continue
        _names[_k] = int(_ref(_v)[1:])
    _i = 0
    while _i < len(_queue):
        _objs[_i] = _box(_queue[_i])
        _i += 1
    _sys.__stderr__.write('\n@@MEMORY@@' + _json.dumps({'names': _names, 'objects': _objs}) + '\n')
"""


def card_memory(runner: list[str], card: dict, code: str) -> dict | None:
    """The picture of memory when a card's code ends (see MEMORY_WRAPPER), or None if it couldn't be taken."""
    files = dict(card.get("files") or {})
    files["main.py"] = code
    _, _, stderr = run_once(runner, MEMORY_WRAPPER, reader_input(card), files, card.get("seed"))
    marker = stderr.rfind("@@MEMORY@@")
    if marker < 0:
        return None
    return json.loads(stderr[marker + len("@@MEMORY@@"):].strip())


def memory_of(picture: dict, wanted: list[str]) -> dict:
    """The picture narrowed to some of its names (in the code's order) and the objects they reach, renumbered."""
    names = [name for name in picture["names"] if name in wanted]
    old = picture["objects"]
    order: list[int] = []

    def visit(n: int) -> int:
        if n not in order:
            order.append(n)
        return order.index(n) + 1

    for name in names:
        visit(picture["names"][name])
    i = 0
    while i < len(order):  # breadth first, as the checker numbers them
        for item in old[order[i] - 1].get("items", []):
            ref = MEMORY_REF.match(item)
            if ref:
                visit(int(ref.group(2)))
        i += 1

    def renumber(item: str) -> str:
        ref = MEMORY_REF.match(item)
        return f"{ref.group(1) or ''}#{order.index(int(ref.group(2))) + 1}" if ref else item

    objects = []
    for n in order:
        box = dict(old[n - 1])
        if "items" in box:
            box["items"] = [renumber(item) for item in box["items"]]
        objects.append(box)
    return {"names": {name: order.index(picture["names"][name]) + 1 for name in names}, "objects": objects}


def check_memory(card: dict, where: str, runner: list[str], report: Report, show: bool) -> None:
    """Cards with `memory`: the picture must be exactly what memory holds when the code ends (the fix's, on a
    bug card). The card picks which names to draw; the checker draws everything they reach."""
    picture = card.get("memory")
    code = card.get("fix") if card.get("type") == "bug" else card.get("code")
    if not isinstance(code, str) or not isinstance(picture, dict) or not isinstance(picture.get("names"), dict):
        return
    real = card_memory(runner, card, code)
    if real is None:
        report.error(where, "couldn't take a picture of memory: the code may have stopped Python itself")
        return
    if show:
        print("[memory, every name]\n" + json.dumps(real, ensure_ascii=False))
    missing = [name for name in picture["names"] if name not in real["names"]]
    if missing:
        report.error(where, f"'memory' draws {', '.join(missing)}, but the code ends without such a name")
        return
    expected = memory_of(real, list(picture["names"]))
    same = list(picture["names"].items()) == list(expected["names"].items()) and picture.get("objects") == expected["objects"]
    if not same:
        report.error(where, "memory holds something else when the code ends:\n" + json.dumps(expected, ensure_ascii=False))


def check_before(card: dict, where: str, runner: list[str], report: Report) -> None:
    """A refactor changes how code reads, never what it does: before and after must print the same."""
    before, code = card.get("before"), card.get("code")
    if not (isinstance(before, str) and isinstance(code, str)):
        return
    status, out, err = run_code(runner, before, reader_input(card), card.get("files"), f"{where} (before)", report, card.get("seed"))
    if status != 0:
        last = err.strip().splitlines()[-1] if err.strip() else "exit " + str(status)
        report.error(where, f"the 'before' code crashed: {last}")
    elif printed(out) != card.get("output", ""):
        report.error(where, f"before prints {printed(out)!r} but after prints {card.get('output', '')!r}: a refactor must not change what the code does")


def check_code(card: dict, where: str, runner: list[str], report: Report, show: bool) -> None:
    code = card.get("code")
    if not isinstance(code, str):
        return
    seed = card.get("seed") if isinstance(card.get("seed"), int) else None
    status, stdout, stderr = run_code(runner, code, reader_input(card), card.get("files"), where, report, seed)
    shown = printed(stdout)
    if status == 0 and card_libraries(card):
        wide = [line for line in shown.split("\n") if len(line) > OUTPUT_WARN_LINE_CHARS]
        if wide:
            report.warn(where, f"prints a line of {len(wide[0])} characters (over {OUTPUT_WARN_LINE_CHARS}), too wide for a phone: show fewer or narrower columns")
    if show:
        print(f"--- {where}\n{shown}" + (f"\n[crashed: {error_name(stderr)}]" if status != 0 else ""))
        if page_after(stderr) is not None:
            print("[page]\n" + str(page_after(stderr)))
        if status > 0:
            print("[traceback]\n" + card_traceback(runner, card, code))

    if status == -1:
        report.error(where, stderr)
        return

    expected_error = card.get("error")
    if expected_error:
        if status == 0:
            report.error(where, f"code was meant to crash with {expected_error}, but it ran fine and printed {shown!r}")
        elif error_name(stderr) != expected_error:
            report.error(where, f"code crashed with {error_name(stderr) or 'unknown error'}, not {expected_error}")
        elif isinstance(card.get("traceback"), str):
            real = card_traceback(runner, card, code)
            if real != card["traceback"].rstrip("\n"):
                report.error(where, f"the traceback differs from what {language(runner)} prints, which is:\n{real}")
    elif status != 0:
        report.error(where, f"code crashed: {last_error_line(stderr, status)}")
        return

    if re.search(r"object at 0x[0-9a-fA-F]+|at 0x[0-9a-fA-F]{6,}>", shown):
        report.error(where, "prints a memory address (object at 0x…), which changes between runs: print something steadier, like a __str__")

    ctype = card["type"]
    if ctype == "order" and status == 0 and shown == card.get("output"):
        lines = code.split("\n")
        page = page_after(stderr)  # on a browser card, a swap that leaves another page is a different program
        for first, second, swapped in order_swaps(lines):
            s_status, s_out, s_err = run_code(runner, "\n".join(swapped), reader_input(card), card.get("files"))
            if s_status == 0 and printed(s_out) == shown and page_after(s_err) == page:
                report.error(where, f"{first} and {second} can swap and it still prints the same: two right answers")
    if ctype == "predict" and not expected_error and "pytest" not in card:
        if shown != card.get("answer"):
            report.error(where, f"{language(runner)} printed {shown!r}, but the card's answer is {card.get('answer')!r}")
    if "output" in card:
        if shown != card["output"]:
            report.error(where, f"{language(runner)} printed {shown!r}, but the card says {card['output']!r}")
    elif ctype in ("syntax", "pick") and not expected_error and shown:
        report.error(where, f"{language(runner)} printed {shown!r}; add it as the card's 'output'")

    if ctype == "trace" and status == 0:
        if runner is JS_RUNNER:
            def run_trace(code: str, files: dict | None, spec: dict) -> tuple[int, str, str]:
                return run_once(runner, code, reader_input(card), files, seed, trace=spec)

            tracecheck.check_run_js(card, where, run_trace, report, show)
        else:
            tracecheck.check_run(card, where, runner, run_once, report, show)

    if isinstance(card.get("page"), str) and ctype != "bug" and status == 0:
        check_page(card, where, page_after(stderr), report)

    fix = card.get("fix")
    if ctype == "bug" and isinstance(fix, str):
        fix_status, fix_stdout, fix_stderr = run_code(runner, fix, reader_input(card), card.get("files"), f"{where} (fix)", report)
        if isinstance(card.get("page"), str) and fix_status == 0:
            check_page(card, where, page_after(fix_stderr), report)
        if show:
            print(f"--- {where} (fixed)\n{printed(fix_stdout)}")
        if fix_status != 0:
            report.error(where, f"the fixed code doesn't work either: {last_error_line(fix_stderr, fix_status)}")
        elif not expected_error and not any(f in card for f in ("pytest", "mypy", "chart")) and printed(fix_stdout) == shown:
            report.error(where, f"the fixed code prints the same as the broken code ({shown!r}), so there's no visible bug")


def check_page(card: dict, where: str, real: str | None, report: "Report") -> None:
    """A browser card's `page`: exactly the page after the run (on a bug card, after the fix's run)."""
    if real is None:
        report.error(where, "the page couldn't be read after the run")
    elif real != card["page"]:
        report.error(where, f"the page differs from what it is after the run, which is:\n{real}")


def check_series(pack: dict, parts: dict[str, list[tuple[str, int, dict]]], where_pack: str, report: Report) -> None:
    """Series parts: listed in pack.json, side by side in one file, a try-it finale, and no finale-length code before it."""
    listed = pack.get("series", [])
    if not isinstance(listed, list) or not all(isinstance(s, dict) for s in listed):
        report.error(where_pack, "'series' must be a list of {\"id\", \"title\"}")
        return
    ids = [s.get("id") for s in listed]
    if len(set(ids)) != len(ids):
        report.error(where_pack, "two series share an id")
    for s in listed:
        if not isinstance(s.get("id"), str) or not isinstance(s.get("title"), str) or not s["title"].strip():
            report.error(where_pack, f"series {s.get('id')!r} needs a text 'id' and 'title'")
        elif s["id"] not in parts:
            report.error(where_pack, f"series {s['id']!r} has no cards")
    for series_id, cards in parts.items():
        where = f"{cards[0][0]} (series {series_id!r})"
        if series_id not in ids:
            report.error(where, "this series isn't listed in pack.json's 'series'")
        files = {f for f, _, _ in cards}
        positions = [i for _, i, _ in cards]
        if len(files) > 1 or positions != list(range(positions[0], positions[0] + len(positions))):
            report.error(where, "a series' parts must sit next to each other, in order, in one card file")
        if len({c.get("topic") for _, _, c in cards}) > 1:
            report.error(where, "all parts of a series must share one topic")
        if not SERIES_MIN_PARTS <= len(cards) <= SERIES_MAX_PARTS:
            report.error(where, f"has {len(cards)} parts (aim for {SERIES_MIN_PARTS} to {SERIES_MAX_PARTS})")
        last = cards[-1][2]
        if "try-it" not in (last.get("tags") or []) or not isinstance(last.get("code"), str):
            report.error(where, "the last part must be a try-it card with the whole program as its code")
        for _, _, card in cards[:-1]:
            if "try-it" in (card.get("tags") or []):
                report.error(where, f"{card.get('id')}: only the last part is the try-it card")


LABEL_KEYS = CARD_TYPES | {"try-it"}


def check_manifest_look(pack: dict, where_pack: str, report: Report) -> None:
    """Optional fields for the pack picker and the words a pack uses on its cards."""
    if "tagline" in pack and (not isinstance(pack["tagline"], str) or word_count(pack["tagline"]) > 10):
        report.error(where_pack, "'tagline' must be text of 10 words or fewer")
    if "colors" in pack:
        colors = pack["colors"]
        if not isinstance(colors, list) or not colors or any(c not in PALETTE for c in colors):
            report.error(where_pack, f"'colors' must be a list of palette names ({sorted(PALETTE)})")
    if "outputFormat" in pack and pack["outputFormat"] not in OUTPUT_FORMATS:
        report.error(where_pack, f"'outputFormat' must be one of {sorted(OUTPUT_FORMATS)}")
    if "errorLine" in pack and (not isinstance(pack["errorLine"], str) or "{error}" not in pack["errorLine"]):
        report.error(where_pack, "'errorLine' must be text containing {error}")
    if "says" in pack and (not isinstance(pack["says"], str) or not 1 <= word_count(pack["says"]) <= 3):
        report.error(where_pack, "'says' (over a crash message, e.g. \"Node says\") must be text of 1 to 3 words")
    labels = pack.get("labels")
    if labels is not None:
        if not isinstance(labels, dict) or not all(isinstance(v, str) and v.strip() for v in labels.values()):
            report.error(where_pack, "'labels' must map card types to label text")
        else:
            for key in labels:
                if key not in LABEL_KEYS:
                    report.error(where_pack, f"'labels': unknown card type {key!r}")


SCRIPT_TAG = '<script src="main.js"></script>'
SELECTOR = re.compile(r"^[#.]?[A-Za-z][\w-]*$")


def check_browser_fields(card: dict, where: str, report: Report) -> None:
    """A browser card's page, actions and page afterwards (scripts/js_browser.cjs runs them)."""
    page = card["files"][BROWSER_PAGE]
    if not isinstance(page, str):
        return
    lines = [line.strip() for line in page.strip().split("\n")]
    if lines[-1:] != [SCRIPT_TAG] or page.count("<script") != 1:
        report.error(where, f"index.html loads its script the way a page does: its last line is {SCRIPT_TAG}, and no other <script>")
    actions = card.get("actions")
    if actions is not None:
        if not isinstance(actions, list) or not 1 <= len(actions) <= ACTIONS_MAX:
            report.error(where, f"'actions' must be a list of 1 to {ACTIONS_MAX} clicks or typings")
        else:
            for action in actions:
                ok = isinstance(action, dict) and (
                    (action.keys() == {"click"} and isinstance(action["click"], str) and SELECTOR.match(action["click"]))
                    or (
                        action.keys() == {"type", "into"}
                        and isinstance(action["type"], str)
                        and isinstance(action["into"], str)
                        and SELECTOR.match(action["into"])
                    )
                )
                if not ok:
                    report.error(where, f"action {action!r}: write {{\"click\": \"#add\"}} or {{\"type\": \"Riya\", \"into\": \"#name\"}}, with a simple selector (#id, .class or a tag)")
                elif len(action.get("click", action.get("into", ""))) > SELECTOR_MAX_CHARS:
                    report.error(where, f"action {action!r}: keep the selector to {SELECTOR_MAX_CHARS} characters")
    if "page" in card and (not isinstance(card["page"], str) or not card["page"].strip()):
        report.error(where, "'page' must be the page's HTML after the run, as text (copy it from the checker's error)")


def check_runner_fields(card: dict, where: str, runner_name: str | None, report: Report) -> None:
    """Fields a pack's language can't use."""
    files = card.get("files") if isinstance(card.get("files"), dict) else {}
    if runner_name != "javascript":
        for field in sorted(BROWSER_FIELDS & card.keys()):
            report.error(where, f"'{field}' is for browser cards, in JavaScript packs")
    elif BROWSER_PAGE in files:
        check_browser_fields(card, where, report)
    else:
        for field in sorted(BROWSER_FIELDS & card.keys()):
            report.error(where, f"'{field}' needs a page: put an index.html in the card's 'files'")
    if runner_name == "javascript":
        for field in sorted(NOT_FOR_JS & card.keys()):
            why = {
                "stdin": "Node has no input()",
                "pytest": "pytest runs Python tests",
                "mypy": "mypy checks Python types",
                "memory": "memory pictures are drawn from a Python run",
                "version": "the version stamp is for Python's version-bound output",
            }.get(field, "it's for Python cards")
            report.error(where, f"'{field}' isn't for JavaScript cards: {why}")
        if card.get("type") == "pick":
            report.error(where, "pick cards are checked with ruff, a Python tool: not for JavaScript cards yet")
        if card.get("type") == "trace" and isinstance(card.get("code"), str) and JS_UNSTEADY.search(card["code"]):
            report.error(where, "a trace card's table must be the same on every run: no Math.random, timers or Date")
        if "main.js" in (card.get("files") or {}):
            report.error(where, "a card's code is main.js, so a file can't take that name")


def check_pack(pack_dir: Path, seen_ids: dict[str, str], report: Report, show: bool) -> int:
    manifest_path = pack_dir / "pack.json"
    where_pack = str(manifest_path.relative_to(ROOT))
    try:
        pack = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        report.error(where_pack, f"can't read: {exc}")
        return 0

    for field in ("id", "name", "topics", "cardFiles"):
        if field not in pack:
            report.error(where_pack, f"missing field '{field}'")
    if pack.get("id") != pack_dir.name:
        report.error(where_pack, f"id {pack.get('id')!r} must match the folder name {pack_dir.name!r}")

    topics = pack.get("topics", []) + pack.get("sprinkleTopics", [])
    topic_ids = {t.get("id") for t in topics}
    if len(topic_ids) != len(topics):
        report.error(where_pack, "two topics share an id")
    for t in topics:
        colors = t.get("colors", [])
        if not isinstance(colors, list) or not colors:
            report.error(where_pack, f"topic {t.get('id')!r} needs a list of 'colors'")
        else:
            for c in colors:
                if c not in PALETTE:
                    report.error(where_pack, f"topic {t.get('id')!r}: unknown colour {c!r} (known: {sorted(PALETTE)})")
        if "mood" in t and t["mood"] not in MOODS:
            report.error(where_pack, f"topic {t.get('id')!r}: unknown mood {t['mood']!r}")

    check_manifest_look(pack, where_pack, report)
    runner_name = pack.get("runner")
    is_sql = runner_name == SQL_RUNNER
    runner = RUNNERS.get(runner_name) if runner_name else None
    if runner_name and runner is None and not is_sql:
        report.error(where_pack, f"unknown runner {runner_name!r} (known: {sorted([*RUNNERS, SQL_RUNNER])})")
    if is_sql and pack.get("outputFormat") != "table":
        report.error(where_pack, "a SQL pack's results are tables: set \"outputFormat\": \"table\"")
    dataset = None
    if is_sql:
        files = pack.get("dataset")
        if not isinstance(files, list) or not files or not all(isinstance(f, str) for f in files):
            report.error(where_pack, "a SQL pack needs 'dataset': the .sql files that build its tables, in order")
        else:
            dataset = sqlcheck.load_dataset(pack_dir, files, report, where_pack)
            if dataset is not None:
                sqlcheck.check_tables_json(pack_dir, dataset, report, where_pack, WRITE_TABLES)
    elif "dataset" in pack:
        report.error(where_pack, "'dataset' is only for SQL packs")

    listed = list(pack.get("cardFiles", []))
    on_disk = sorted(str(p.relative_to(pack_dir)) for p in (pack_dir / "cards").glob("*.json"))
    for path in on_disk:
        if path not in listed:
            report.error(where_pack, f"{path} exists but isn't in cardFiles")
    for path in listed:
        if path not in on_disk:
            report.error(where_pack, f"cardFiles lists {path}, which doesn't exist")

    index_path = pack_dir / "index.ts"
    index_src = index_path.read_text(encoding="utf-8") if index_path.exists() else ""
    if not index_src:
        report.error(str(index_path.relative_to(ROOT)), "missing: the app loads the pack through this file")
    for path in listed:
        if index_src and f"'./{path}'" not in index_src:
            report.error(str(index_path.relative_to(ROOT)), f"doesn't import ./{path}, so the app won't see those cards")
    if is_sql and index_src and "'./data/tables.json'" not in index_src:
        report.error(str(index_path.relative_to(ROOT)), "doesn't import ./data/tables.json, so cards can't show the tables")

    id_prefix = pack.get("idPrefix", "")
    pins = pinned_versions()
    runs: list[tuple[dict, str]] = []  # cards whose code gets run, checked together at the end
    unchecked: dict[str, list[str]] = {}  # library -> cards that couldn't run because of it
    series_parts: dict[str, list[tuple[str, int, dict]]] = {}
    hooks: dict[str, str] = {}
    count = 0
    for rel in listed:
        file_path = pack_dir / rel
        if not file_path.exists():
            continue
        where_file = str(file_path.relative_to(ROOT))
        try:
            cards = json.loads(file_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            report.error(where_file, f"not valid JSON: {exc}")
            continue
        if not isinstance(cards, list):
            report.error(where_file, "must be a list of cards")
            continue
        for i, card in enumerate(cards):
            if not isinstance(card, dict):
                report.error(f"{where_file}[{i}]", "card must be an object")
                continue
            count += 1
            card_id = card.get("id", f"#{i}")
            where = f"{where_file} {card_id}"
            if isinstance(card_id, str):
                if not card_id.startswith(id_prefix):
                    report.error(where, f"id must start with {id_prefix!r}")
                if card_id in seen_ids:
                    report.error(where, f"duplicate id (also in {seen_ids[card_id]})")
                seen_ids[card_id] = where_file
            hook = card.get("hook")
            if isinstance(hook, str):
                key = " ".join(hook.lower().split())
                if key in hooks:
                    report.error(where, f"same hook as {hooks[key]}")
                hooks[key] = str(card_id)
            check_fields(card, where, topic_ids, report)
            image = card.get("image")
            if card.get("type") == "cover" and isinstance(image, str):
                art = pack_dir / "art" / f"{image}.png"
                if not FILE_NAME.match(image) or not art.exists():
                    report.error(where, f"image {image!r}: there's no art/{image}.png in the pack")
                elif index_src and f"'./art/{image}.png'" not in index_src:
                    report.error(where, f"image {image!r}: index.ts doesn't import ./art/{image}.png into the pack's images")
            if isinstance(card.get("series"), str):
                series_parts.setdefault(card["series"], []).append((where_file, i, card))
            if not is_sql:
                for field in sorted(SQL_ONLY_FIELDS & card.keys()):
                    report.error(where, f"'{field}' is only for SQL packs")
            else:
                for field in sorted(PYTHON_ONLY_FIELDS & card.keys()):
                    report.error(where, f"'{field}' is only for Python packs")
                if card.get("type") == "pick":
                    report.error(where, "pick cards are checked with ruff, so they're only for Python packs")
                if card.get("type") == "trace":
                    report.error(where, "trace cards record Python variables as the code runs, so they're only for Python packs")
            check_runner_fields(card, where, runner_name, report)
            if is_sql and card.get("type") in CARD_TYPES:
                if dataset is not None:
                    sqlcheck.check_card(card, where, dataset, report, show)
            elif runner and card.get("type") in CARD_TYPES:
                blocked = [lib for lib in sorted(card_libraries(card)) if library_problem(lib, pins)]
                for lib in blocked:
                    unchecked.setdefault(lib, []).append(str(card_id))
                if not blocked:
                    runs.append((card, where))
            elif "code" in card and not runner and not is_sql:
                report.warn(where, "pack has no runner, so this code wasn't run")
    if runner:
        run_all(runs, runner, report, show)
    for lib, ids in unchecked.items():
        report.error(where_pack, f"{len(ids)} card(s) not run ({', '.join(ids[:3])}{', …' if len(ids) > 3 else ''}): {library_problem(lib, pins)}")
    if series_parts or "series" in pack:
        check_series(pack, series_parts, where_pack, report)
    return count


def check_running(card: dict, where: str, runner: list[str], show: bool) -> Report:
    """Run one card's code and everything that goes with it, into a report of its own."""
    report = Report()
    check_code(card, where, runner, report, show)
    if card.get("type") == "pick":
        check_pick(card, where, runner, report, show)
    if "pytest" in card:
        check_tests(card, where, report, show)
    if "mypy" in card:
        check_types(card, where, report, show)
    if "before" in card:
        check_before(card, where, runner, report)
    if "memory" in card:
        check_memory(card, where, runner, report, show)
    if "chart" in card:
        chartcheck.check_run(card, where, runner, run_once, report, show)
    check_proof(card, where, runner, report)
    return report


def run_all(runs: list[tuple[dict, str]], runner: list[str], report: Report, show: bool) -> None:
    """Check the cards' code several at a time (each run is its own Python process, so threads only wait),
    then add their findings in card order, so the report reads the same however the runs were spread."""
    workers = 1 if show else max(1, CARD_WORKERS)
    if any("matplotlib" in card_libraries(card) or "chart" in card for card, _ in runs):
        # Matplotlib builds its font cache on first import; do that once, before four runs race to.
        subprocess.run([*runner, "import matplotlib.pyplot"], capture_output=True, env={**os.environ, "MPLBACKEND": "Agg"}, timeout=120)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for found in pool.map(lambda job: check_running(job[0], job[1], runner, show), runs):
            report.errors.extend(found.errors)
            report.warnings.extend(found.warnings)


WRITE_TABLES = "--write-tables" in sys.argv[1:]


def main() -> int:
    show = "--show" in sys.argv[1:]
    report = Report()
    seen_ids: dict[str, str] = {}
    pack_dirs = sorted(p.parent for p in PACKS_DIR.glob("*/pack.json"))
    args = sys.argv[1:]
    if "--pack" in args:  # check one pack only: --pack sql
        wanted = args[args.index("--pack") + 1] if args.index("--pack") + 1 < len(args) else ""
        pack_dirs = [p for p in pack_dirs if p.name == wanted]
    if not pack_dirs:
        print(f"No packs found in {PACKS_DIR}")
        return 1

    total = 0
    for pack_dir in pack_dirs:
        total += check_pack(pack_dir, seen_ids, report, show)

    if any('"runner": "javascript"' in (p / "pack.json").read_text(encoding="utf-8") for p in pack_dirs):
        status = node_status()
        if status:
            (report.error if status[0] == "error" else report.warn)("JavaScript", status[1])

    if any((p / "pack.json").read_text(encoding="utf-8").find('"runner": "sql"') != -1 for p in pack_dirs):
        status = sqlcheck.duckdb_status()
        if status:
            (report.error if status[0] == "error" else report.warn)("SQL", status[1])

    for w in report.warnings:
        print(f"warning  {w}")
    for e in report.errors:
        print(f"ERROR    {e}")
    print(f"\nChecked {total} cards in {len(pack_dirs)} pack(s): "
          f"{len(report.errors)} error(s), {len(report.warnings)} warning(s).")
    return 1 if report.errors else 0


if __name__ == "__main__":
    sys.exit(main())
