# Python pack: stage 3, good habits

This is the map for topics 26–33.

By now the reader can write real programs: classes, recursion, searching, their own modules and five small projects. What they can't yet do is keep a program healthy. Stage 3 teaches the habits that make code easy to **read** (style, naming, clean functions) and quick to **fix** (error messages, debugging, handling errors properly). It also covers code you can **trust** (tests, type hints).

These are the habits that separate "it works on my laptop" from code other people can use. The writers work from this file, so make changes here first.

**Status:** stage 3 is written. Waves 9–12 (topics 26–33): the `traceback` field, `pick` cards checked with ruff, refactor cards (`before`), real pytest runs (`pytest`), type checks with mypy (`mypy`), four project series and 40 facts bring the pack to 1,101 cards. The stage 3 cover waits for its Codex image.

## What stays the same

- **Cards:** one idea per card, in plain words. Explain any jargon the first time it appears.
- **Mix:** about 2/3 active cards and 1/3 teaching cards. Each topic gets one arcade boss card, and a try-it card comes last.
- **Levels:** level 2 cards, with harder cards and bosses at level 3.
- **Limits:** a fact every 5 cards. Code runs to 7 lines of 34 characters, or 12 lines on a try-it card.
- **Put-in-order cards:** where structure matters, e.g. a test's arrange, act and check steps.
- **Never wrong, even about style.** Stage 3 makes claims like "this is the better name" or "this test catches the bug". So the checker gets real tools to back each claim up: a linter, pytest and mypy, each pinned to one version.

## What's new

### Real error messages: the `traceback` field (wave 9)

Topic 14 showed only an error's name (`NameError`). Now cards show the whole message Python prints, called the traceback.

- The checker runs the code as `main.py`, captures the real traceback, and requires the card's `traceback` text to match it exactly. Folders are trimmed to bare file names, and the `^^^^` markers under runtime errors are dropped (a SyntaxError keeps its `^`). `--show` prints the text to copy. **Built in wave 9.**
- The app shows it as a red-edged terminal block ("PYTHON SAYS"): under the code on quiz, true/false and syntax cards; in place of the symptom on bug cards; after the answer on predict cards, where it would otherwise give the answer away.
- One idea for a card where you tap the traceback line that points at the problem. It would be nice but isn't needed: `predict`/`quiz` cards with a `traceback` cover most of it.

### Which is better? The new `pick` card (wave 10)

Two short snippets, A and B, sit side by side or one above the other. You tap the better one. Then the card says why, in one line.

- **Same behaviour:** the checker runs both snippets, and they must print the same thing. So the choice is never about which one works; it's about which one reads better.
- **Style claims:** when the card names a style rule ("names use snake_case", "spaces around `=`"), the linter ([ruff](https://docs.astral.sh/ruff/), pinned) must flag the worse snippet with that rule's code and the better snippet must be clean.
- **Judgement calls:** a card can be about something no linter checks, like a clearer function name. It then says so with a `"judgement": true` field, and it needs a short reason in `explanation`.
- **Built in wave 10:** `code` is snippet A, `alt` snippet B, `answer` `"A"` or `"B"`, `output` what both print. The checker runs ruff 0.17.8 with `--preview` (some pycodestyle rules, like E225, only exist there). The better snippet must pass the E, W, F, N and A rule sets, leaving out the blank-line rules (E3) and E226, which only count when a card names them. ruff has no rule for a one-line `def` (pycodestyle's E704 isn't in ruff), so a card about that is a judgement call.

### Refactor cards (wave 11)

A **refactor** rewrites code to be cleaner without changing what it does. A `pick` card can show a before/after pair. A `syntax` card can show the after with a `before` field: the old code, shown dimmed above it. Either way, the checker requires both versions to print exactly the same thing. That is the whole definition of a refactor, so the card proves it.

### Running real tests (wave 11)

- A card's `files` can include a test file, `test_*.py`.
- A new `pytest` field says what pytest's summary line must read, e.g. `"1 failed, 2 passed"`. The checker runs pytest in the card's folder and compares that line, with the timing removed.
- The app shows the summary like a terminal, coloured green or red.
- **Built in wave 11:** the card's `code` is saved as `main.py`, so tests start `from main import …`. `pytest` holds the `FAILED …` lines too, not just the summary, so a card can show *which* test failed and why. pytest 9.2.0 is pinned. Refactor cards use `before` on syntax cards (and `pick` for before/after choices).

### Type checks (wave 12)

- A new `mypy` field holds the error mypy reports for the card's code, with the line number and the error code, e.g. `"line 3: arg-type"`. An empty string means mypy finds nothing wrong.
- The checker runs mypy, pinned, and compares.
- This is how a card can prove the key surprise of type hints: Python itself ignores them, so the code still runs, but mypy catches the mistake.
- **Built in wave 12:** `mypy` holds mypy's whole report as it prints it (`main.py:3: error: Argument 1 to "bill" has incompatible type "str"; expected "int"  [arg-type]`, then `Found 1 error in 1 file (checked 1 source file)`), not a shorthand, so the card shows exactly what the reader will see. mypy 2.5.0 is pinned and runs with no config and no cache. Shown like pytest's report, as a little terminal.

### Tools in CI

- `requirements-dev.txt` pins ruff, pytest and mypy.
- CI installs them before running the cards.
- `npm run cards` fails with a clear message if one is missing, rather than skipping the cards that need it.

## The waves

| Wave | Topics | Cards (approx.) | Engine work |
|---|---|---|---|
| 9 | 26 Reading error messages, 27 Debugging | 50 | `traceback` field, the stage 3 cover |
| 10 | 28 Errors, handled properly, 29 Style & naming | 52 | `pick` cards, ruff in the checker |
| 11 | 30 Clean code & refactoring, 31 Testing | 56 | refactor check, pytest cards |
| 12 | 32 Type hints, 33 Stage 3 projects | 44 | mypy cards |

That's about 200 path cards plus about 40 facts, taking the pack from 848 to about **1,090 cards**. After each wave: a new build, a few days of use, then adjust the next wave.

---

## 26. Reading error messages (~24 cards)

A traceback looks scary, so this topic opens with the friendliest truth: read it **from the bottom up**.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | An error message is help, not a telling-off: Python says what went wrong and where | Closing the error without reading it |
| 2 | Read from the bottom: the last line names the error and gives its message | Starting at the top, where the oldest call is |
| 3 | The `line 3` part, and the copy of that line Python shows you | |
| 4 | The usual suspects, each with its real message: `NameError` (typo), `TypeError` (`"5" + 3`), `ValueError` (`int("five")`), `IndexError`, `KeyError`, `AttributeError`, `ZeroDivisionError` | |
| 5 | `SyntaxError` is different: Python stops before running a single line, so nothing prints at all; newer Pythons point at the exact spot (`'(' was never closed`) | Expecting the lines above the mistake to run first |
| 6 | `IndentationError` and its message | |
| 7 | A traceback through functions: one line per call, oldest at the top, the crash at the bottom (level 3) | Blaming the function that crashed when the bad value came from its caller |
| 8 | "Did you mean …?" hints in newer Pythons (e.g. `NameError: name 'pirnt' is not defined. Did you mean: 'print'?`) | |
| 9 | Searching the last line online is a normal, good move | |

Try-it: break a program on purpose in three ways and read each message. Boss: a three-function traceback. Which function holds the real mistake?

## 27. Debugging (~26 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A bug that doesn't crash is the hard kind: wrong output, no message | |
| 2 | Print debugging: print the values in the middle, with labels (`print("total:", total)`) | Prints with no labels, so you can't tell which is which |
| 3 | f-string debugging: `print(f"{total=}")` prints `total=42` | |
| 4 | Check your guess: what did you *expect* here? Where does reality first differ? | |
| 5 | Narrow it down: halve the program (like binary search) until the bug has nowhere to hide | |
| 6 | Classic bugs, as bug cards: off by one, `=` vs `==` (in Python it's a SyntaxError in an `if`), `/` vs `//`, a list changed while looping over it, a variable reset inside a loop, comparing `"5"` with `5` | |
| 7 | Rubber duck debugging: explain your code line by line, out loud | |
| 8 | `breakpoint()` and a debugger: pause, look, step (concept cards; the checker can't step) | |
| 9 | Fix one thing at a time, then run again | Changing five things at once |
| 10 | Read your code as Python would, not as you meant it (level 3) | |

Try-it: a short program with two hidden bugs. Find them with labelled prints. Boss: a loop whose total comes out 10 too high. Trace it.

## 28. Errors, handled properly (~24 cards)

Topic 14 caught errors. This topic makes them, and handles them well.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `raise ValueError("price can't be negative")`: your own error, with a clear message | Returning `-1` or `None` silently |
| 2 | Catch only what you expect: `except ValueError:` | A bare `except:` hides typos and every other bug (level 3) |
| 3 | `except ValueError as e:` and printing `e` | |
| 4 | `else`: runs only when nothing went wrong | |
| 5 | `finally`: runs no matter what (order of prints, level 3) | |
| 6 | Check first, or try and catch? (Python's "ask forgiveness" style, with the fact card) | |
| 7 | `with open(...)` closes the file even when an error happens | |
| 8 | Raising inside a function, catching it in the caller | Catching too deep, so the caller never knows |
| 9 | Your own exception class (light): `class OutOfStock(Exception): pass` | |
| 10 | Error messages for humans: say what's wrong *and* what to do | |

Try-it: a `withdraw` that raises on overdraft, plus a caller that catches it and explains. Boss: try/except/else/finally inside a function that returns. Trace the order.

## 29. Style & naming (~28 cards)

Most of this topic is `pick` cards, each one backed by ruff.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Code is read far more often than it's written (the PEP 8 fact) | |
| 2 | Names that say what they hold: `price` beats `p`, and `chai_price` beats `price2` | `x`, `data`, `temp`, `thing` |
| 3 | snake_case for variables and functions, CapWords for classes, UPPER_CASE for constants | camelCase from other languages |
| 4 | Booleans read like questions: `is_open`, `has_paid` | |
| 5 | Functions are verbs: `get_total`, `send_bill` | |
| 6 | Spaces: around `=` and operators, after commas, none inside brackets | |
| 7 | 4 spaces of indent; blank lines between functions | Mixing tabs and spaces |
| 8 | One statement per line | `if x: y = 1; z = 2` |
| 9 | Comments say *why*, not *what* | `i += 1  # add 1 to i` |
| 10 | Docstrings: the first line inside a function; `help()` and `__doc__` show them | A comment where a docstring belongs |
| 11 | Formatters like Black do the spacing for you (the fact card) | |
| 12 | Don't shadow built-ins: `list = [...]`, then `list("abc")` breaks | |

Try-it: rename everything in a messy 6-line program. Boss: one snippet with five style problems. Which one does ruff list first?

## 30. Clean code & refactoring (~26 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A refactor: same behaviour, cleaner code (the checker proves "same") | Changing the behaviour while "tidying" |
| 2 | Don't repeat yourself: the same three lines twice → one function | |
| 3 | Magic numbers → named constants: `* 0.18` → `GST = 0.18` | |
| 4 | Small functions that do one thing | One function that reads, calculates and prints |
| 5 | Early return instead of deep nesting | An `if` inside an `if` inside an `if` |
| 6 | Return values; let the caller print | Printing inside every function (review of topic 11) |
| 7 | Readable over clever: a plain loop beats a one-line puzzle | |
| 8 | Built-ins instead of hand-made loops: `sum`, `max`, `any`, `enumerate` | `for i in range(len(items))` when you need the items |
| 9 | `enumerate()` and `zip()` as clean-code tools | |
| 10 | Delete dead code; version control remembers it | Commented-out code piling up |

Try-it: refactor a chai stall bill (from topic 17) and check it still prints the same. Boss: four refactors of one function. Which one changed what it does?

## 31. Testing (~30 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A test is code that checks code, so you don't have to check by hand every time | |
| 2 | `assert total == 30`: silent when true, `AssertionError` when false | |
| 3 | A test function: arrange, act, check (an order card) | |
| 4 | Test the edges: zero, empty list, one item, negative, the biggest | Testing only the happy middle |
| 5 | pytest: files named `test_*.py`, functions named `test_*`, plain `assert` | A test function not named `test_…`, so it never runs |
| 6 | Reading pytest's summary: `2 passed`, `1 failed` | |
| 7 | A failing test is good news: it found the bug before a user did | |
| 8 | Testing that an error is raised: `pytest.raises(ValueError)` (light) | |
| 9 | Write the test first, watch it fail, then make it pass (TDD, light) | |
| 10 | Floats in tests: `0.1 + 0.2 == 0.3` fails; use `round` or `pytest.approx` | |
| 11 | Tests that need nothing outside: no `input()`, no network | |

Try-it: three pytest tests for a `discount(price, percent)` function. Run them, then break the function to watch one fail. Boss: a test suite that passes, yet the function has a bug. Which edge case is missing?

## 32. Type hints (~18 cards, light)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `def bill(cups: int) -> int:` reads like a label on a box | |
| 2 | Python ignores hints when it runs: `bill("3")` still runs (and does something odd) | Believing hints stop bad values |
| 3 | mypy reads the hints and catches the mistake before you run | |
| 4 | Hints on variables, and `list[int]`, `dict[str, int]` | |
| 5 | `str | None` for "maybe nothing", with the `if x is None` check | |
| 6 | Hints as documentation: your editor uses them to help you | |
| 7 | When to bother: functions other people call | Hinting every tiny variable |

Try-it: add hints to three functions and run mypy on them. Boss: mypy reports one error. On which line, and why?

## 33. Stage 3 projects (~26 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | Fix the broken bill | a buggy program read through its traceback, debugged with prints, then fixed (topics 26–27) |
| 2 | Tidy the scorecard | the topic 17 cricket scorecard, refactored step by step with the output checked unchanged (topics 29–30) |
| 3 | Tested tip calculator | written test-first with pytest, then hinted and checked with mypy (topics 31–32) |
| 4 | A safe input helper | `ask_number(prompt)` that raises, catches and re-asks, with tests (topics 28 and 31) |

---

## Facts for stage 3

About 40, in the same three sets (history, world, stories). Use well-documented ones only. Ideas that fit this stage:

- PEP 8, Python's style guide, was written in 2001 by Guido van Rossum, Barry Warsaw and Nick Coghlan. It says code is read much more often than it is written.
- Black, the formatter "with any colour you like" (as long as it's black), came out in 2018.
- Brian Kernighan: debugging is twice as hard as writing the code, so code written as cleverly as you can is too clever to debug (*The Elements of Programming Style*, with P. J. Plauger).
- Rubber duck debugging comes from *The Pragmatic Programmer* (1999).
- Ariane 5's first flight in 1996 failed because a 64-bit number was squeezed into 16 bits.
- The Mars Climate Orbiter was lost in 1999 because one team used pound-seconds and another newton-seconds (a units mismatch, the kind of thing type hints and tests exist for).
- In 2012, Knight Capital lost about $440 million in 45 minutes when old, unused code woke up on one server (dead code; deploying carefully).
- Kent Beck and Erich Gamma wrote JUnit on a flight in 1997. It started the testing frameworks pytest descends from.
- Type hints arrived in Python 3.5 (2015, PEP 484). mypy began as Jukka Lehtosalo's PhD project.
- "Heisenbug": a bug that disappears when you try to look at it.
- Python 3.10–3.13 made error messages much friendlier ("Did you mean…?"), with work led by Pablo Galindo Salgado.

## Questions for Aayush

1. **Size.** Eight topics and about 200 cards, like stage 2. Or lighter, with style and type hints folded into other topics, to reach stage 4 (how Python works inside) and stage 5 (NumPy, pandas, charts) sooner?
2. **The `pick` card** ("which is better, A or B?"). Happy with it as stage 3's new format?
3. **Stage cover.** Another Codex illustration in the same style? A prompt is ready in `art/BRIEF.md`: the snake with a magnifying glass, looking at a bug.
