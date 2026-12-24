# Python pack: content plan for topics 8–17

The map for the rest of the beginner path. It's written for a reader who has
never coded and has just finished topics 1–7 (print, variables, numbers,
strings, input, comparisons, if/else). Each idea builds only on what came
before it. The writers work from this file, so change it here first.

**Status:** the beginner path (topics 1–17) is done: waves 1–4 shipped, 564 cards including facts. Stage 2, thinking like a programmer, is done too (see [STAGE2.md](STAGE2.md)): waves 5–8 (topics 18–25) bring the pack to 848 cards. Stage 3, good habits, is done too (see [STAGE3.md](STAGE3.md)): waves 9–12 (topics 26–33) bring the pack to 1,101 cards. Stage 4, how Python works inside, is done too (see [STAGE4.md](STAGE4.md)): waves 13–17 (topics 34–42) bring the pack to 1,367 cards. Stage 5, Python's famous libraries, is done too (see [STAGE5.md](STAGE5.md)): waves 18–22 (topics 43–51) bring the pack to 1,644 cards. Stage 6, automate the boring stuff, is proposed in [STAGE6.md](STAGE6.md): topics 52–60, waves 23–27.

## How each topic is built

- **Ideas in order.** One idea per card, as in topics 1–7. Each idea row says
  which classic beginner mistake its cards go after, because the mistakes are
  where the "what does this print?" cards come from.
- **Mix per topic:** about 2/3 active cards (predict, quiz, true/false, spot
  the bug), 1/3 syntax cards that teach. One arcade "boss" card near the end.
  The last card is a "try it in a real file" card.
- **Review built in.** Each topic reuses ideas from earlier topics on purpose
  (lists inside loops, `input()` inside functions), so old ideas keep coming back.
- **New card type from wave 1: `bug` (spot the bug).** Tap the broken line.
  The checker runs the code to confirm it really breaks, and also runs a
  fixed version to confirm the fix works. No on-device Python needed.
- **Facts:** one every 5 cards, as now. The rest of the path needs about 60
  more. Besides history and "Python in the wild", a third set: **computing
  stories** (the first programmer, why bugs are called bugs, and so on). Only
  well-documented facts.

## The waves

| Wave | Topics | Cards (approx.) |
|---|---|---|
| 1 | 8 Lists, 9 `for` loops, 10 `while` loops | 98 + bug cards engine |
| 2 | 11 Functions, 12 Dictionaries | 72 |
| 3 | 13 Tuples & sets, 14 Errors, 15 Files, 16 Modules | 92 |
| 4 | 17 Mini projects (as multi-part series) | ~30 + series engine |

Facts are added in each wave. The total ends up at about **550 cards**. After
each wave: new build, a few days of use, then adjust the next wave.

---

## 8. Lists (~34 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A list keeps many values under one name: `[ ]` and commas | Thinking you need `team1`, `team2`, `team3` |
| 2 | Lists can hold text, numbers, a mix, or nothing: `[]` | |
| 3 | Pick an item by position: `[0]` first, `[-1]` last (same as strings) | Counting from 1 |
| 4 | `len()` counts items | `players[len(players)]` → IndexError |
| 5 | Change one item: `scores[1] = 90` | Lists can change, but strings can't (`name[0] = "R"` → TypeError) |
| 6 | `.append()` adds to the end | `items = items.append(5)` leaves `None` |
| 7 | `.insert()` (light) | |
| 8 | `.remove(value)` and `.pop()` | `.remove()` only takes the first match; a missing value → ValueError |
| 9 | `in` works on lists too | |
| 10 | Slices work on lists: `[1:3]` | Stop index not included (review) |
| 11 | `+` joins lists, `*` repeats them | |
| 12 | `.sort()` vs `sorted()` | `marks = marks.sort()` gives `None` |
| 13 | `min()`, `max()`, `sum()` | |
| 14 | Text ↔ list: `.split()` and `" ".join()` | `input().split()` gives text, not numbers |
| 15 | Two names, one list: `b = a` then `b.append()` changes `a` too (level 2) | The opposite of variables card 012, where a copied number stayed put; fix with `.copy()` |

Try it: a shopping list you add to and print. Boss: append, sort and slice in one go.

## 9. `for` loops and `range` (~36 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `for item in list:` runs the block once per item | |
| 2 | The loop variable's name is yours to choose | Thinking `for player in` must match the list's name |
| 3 | Indentation decides what repeats (same rule as `if`) | Printing inside vs after the loop |
| 4 | Looping over a string goes letter by letter | |
| 5 | `range(5)` gives 0 to 4 | Expecting 5 to be included |
| 6 | `range(1, 6)`, steps, counting down: `range(5, 0, -1)` | |
| 7 | Running total: `total = 0`, then `total += price` | Putting `total = 0` inside the loop |
| 8 | Counting with an `if` inside the loop | |
| 9 | Building a new list with `.append()` in a loop (filtering) | |
| 10 | `print(..., end=" ")` keeps output on one line | |
| 11 | Building up a string in a loop | |
| 12 | `range(len(list))` and `enumerate()` (light) | |
| 13 | Changing the loop variable doesn't change the list (level 2) | `for p in prices: p = p * 2` |
| 14 | A loop inside a loop (level 2) | Miscounting how many times the inner line runs |

Try it: a times table for any number. Boss: count the prints in a nested loop.

## 10. `while` loops (~28 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `while condition:` repeats as long as the condition is True | |
| 2 | Something must change, or it never stops | Forgetting `count += 1`, an endless loop (taught by quiz and true/false, since cards can't run forever) |
| 3 | `<` vs `<=` in the condition | Off by one |
| 4 | A loop that never runs, because the condition is False at the start | |
| 5 | `for` vs `while`: known count vs "until something happens" | |
| 6 | Doubling or saving until a target is reached | |
| 7 | Keep asking until the user types `quit` (several typed lines) | |
| 8 | `break` leaves the loop right now; the `while True:` + `break` pattern | |
| 9 | `continue` skips to the next round (works in `for` too) | Code after `continue` never runs that round |

Try it: guess-the-number with a fixed secret. Boss: trace a `while` loop with a `break`.

## 11. Functions (~40 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `def` gives a block of code a name; `name()` runs it | |
| 2 | Defining doesn't run it | A function defined but never called prints nothing |
| 3 | Define before you call | Calling first → NameError |
| 4 | Parameters: give the function something to work on | |
| 5 | Several parameters; order matters | |
| 6 | Wrong number of arguments → TypeError | |
| 7 | `return` hands a value back | **Print vs return**: `total = add(2, 3)` gives `None` when the function only prints |
| 8 | `return` ends the function at once | Code after `return` never runs |
| 9 | A `return` inside a loop stops after the first item (level 2) | |
| 10 | Using returned values: `price(2) + price(3)` | |
| 11 | Default values: `def greet(name="friend")` | |
| 12 | Naming arguments: `greet(name="Riya")` (light) | |
| 13 | Variables made inside a function don't exist outside | NameError outside the function |
| 14 | Functions calling functions | |
| 15 | You've been calling functions all along: `print`, `len`, `input` | |
| 16 | Good function names are verbs: `add_tip`, `check_marks` | |

Try it: a tip calculator function. Boss: trace two functions that call each other.

## 12. Dictionaries (~32 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Pairs of key → value, like a menu: `{"chai": 15}` | |
| 2 | Look up by key: `menu["chai"]` | A missing key → KeyError |
| 3 | `.get(key, default)` for a safe lookup | |
| 4 | Add or change: `menu["vada pav"] = 20` | |
| 5 | Keys are unique; the last one wins | |
| 6 | `in` checks keys, not values | `15 in menu` is False |
| 7 | `len()`, `del`, `.pop()` | |
| 8 | Looping gives keys; `.values()`, `.items()` | |
| 9 | Counting things with a dictionary (level 2) | |
| 10 | Records: a dictionary per person, a list of dictionaries (light) | |
| 11 | Lists can't be keys (level 2) | TypeError |

Try it: a menu and an order total. Boss: count runs per player from a list of balls.

## 13. Tuples & sets (~22 cards, light)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A tuple is a list that can't change: `( )` | Changing one → TypeError |
| 2 | A one-item tuple needs a comma: `(5,)` | `(5)` is just 5 |
| 3 | Unpacking: `name, age = "Riya", 20` | Wrong count → ValueError |
| 4 | Swap in one line: `a, b = b, a` | |
| 5 | Return two values from a function | |
| 6 | A set keeps only unique values: `set(list)` drops duplicates | |
| 7 | Sets have no order and no positions | `my_set[0]` → TypeError |
| 8 | `{}` is an empty dictionary, not a set | |
| 9 | Common items: `&`; all items: `\|` (light) | |

## 14. Errors & `try/except` (~26 cards, light)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Read an error from the bottom up: last line = what, line number = where | Panicking at the whole wall of text |
| 2 | Recap of the errors met so far (review cards) | |
| 3 | `try:` / `except ValueError:` catches a crash | |
| 4 | After `except`, the program carries on | |
| 5 | Catch the error you expect, by name | A bare `except:` hides typos |
| 6 | Ask again until the input is a number (with `while`) | |
| 7 | `else` and `finally` (light) | |
| 8 | Spot-the-bug cards fit this topic well | |

## 15. Files (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `with open("notes.txt") as f:` and `f.read()` | |
| 2 | Missing file → FileNotFoundError | |
| 3 | Line by line: `for line in f:` | Blank lines between, from the hidden `\n` |
| 4 | `.strip()` removes the `\n` | |
| 5 | Writing: `"w"` | **`"w"` wipes the file first** |
| 6 | Appending: `"a"` | |
| 7 | `.write()` takes text only and adds no new line | Writing a number → TypeError; everything on one line |

Engine work for this topic: a card field `files` (a pretend file and its
contents, shown on the card), and the checker runs each card in a fresh
temporary folder.

## 16. Modules & imports (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `import math` then `math.sqrt(16)` | Using `sqrt` without `math.` → NameError |
| 2 | `math.pi`, `math.ceil()`, `math.floor()` | |
| 3 | `from math import pi` | |
| 4 | `import random`: `random.randint(1, 6)` includes both ends | Unlike `range` |
| 5 | `random.choice(list)` | |
| 6 | Never name your file `random.py` | Your file hides the real module |
| 7 | `import ... as ...` (light) | |
| 8 | pip and PyPI: add-ons other people made (links to the fact card) | |

Random results can't be checked by running once, so those cards only print
things that are always true, like `1 <= roll <= 6`.

## 17. Mini projects (5 series, ~32 cards)

Each project is a **series**: 5–7 cards in a row, "Part 2/6", that build one
small program. Each part adds a few lines (marked with `added`) and is still
an active card where it can be: "what does this part print?", spot the bug,
a quiz on the choice just made. The last part is a try-it card with the
whole program (up to 12 lines) and a nudge to type it into a real file and
change it. Each part's code runs on its own, so earlier pieces appear as
stand-ins (`secret = 7` until the part that makes it random).

| # | Series | Builds on | Parts, roughly |
|---|---|---|---|
| 1 | Password checker | strings, `len`, `in`, `if`, `any`-style loops | ask for a password → too short? → has a digit? (loop over letters) → not "password123" → strong/weak message → whole program |
| 2 | Chai stall bill | dictionaries, loops, input, round | menu dictionary → look up one order → loop over an order list → total → add a tip and round → print a neat bill (f-strings) → whole program |
| 3 | Cricket scorecard | lists, `sum`, `max`, `len`, f-strings, functions | runs list → total and average → top score and who made it (zip or index) → fifties with a loop → a `scorecard()` function → whole program |
| 4 | Guess the number (arcade) | `random`, `while`, `if/elif`, `int(input())`, `try` | fixed secret → one guess with higher/lower → loop until right → count tries → make it random → catch letters → whole program (seeded sample run) |
| 5 | To-do list that remembers | lists, files, `"a"` vs `"w"`, `.strip()` | a list of jobs → add with input → save to a file → read it back on start → tick one off (remove + rewrite with "w") → whole program |

The guess-the-number series wears the arcade mood: it's a game.

---

## After the beginner path: later stages

Topics 1–17 make someone a beginner who can write small programs. The
stages below take them further, in the same feed and the same card style.
They get their own detailed maps when we reach them; this is the outline,
so the earlier topics can set them up.

**Stage 2: Thinking like a programmer** (detailed map: [STAGE2.md](STAGE2.md))
- Comprehensions, `lambda`, `*args`, more on scope
- **Object-oriented programming:** classes and objects, `__init__`, methods,
  `self`, attributes, inheritance (light), when a class helps and when it doesn't
- Recursion, plus algorithm basics (searching, sorting, "how slow is this?",
  big O in plain words). Deeper data structures and algorithms go in a
  separate DSA pack later.
- Packages, `pip`, virtual environments

**Stage 3: Good habits** (detailed map: [STAGE3.md](STAGE3.md))
- Naming, PEP 8 style, comments vs docstrings
- Small functions, don't repeat yourself, readable over clever
- Debugging: reading tracebacks, print debugging, a debugger
- Testing basics: `assert`, then a first `pytest` test
- Type hints (light)

**Stage 4: How Python works inside** (detailed map: [STAGE4.md](STAGE4.md), done)
- Names vs objects: variables are labels, `id()`, `is` vs `==`
- Mutable vs immutable, and why `b = a` shares a list (set up in topic 8)
- Memory: reference counting, garbage collection
- From source to bytecode: what happens when you press Run (`dis`), CPython,
  the GIL in plain words
- Why `0.1 + 0.2` isn't `0.3` (set up in topic 3)

**Stage 5: Python's famous libraries** (detailed map: [STAGE5.md](STAGE5.md), done)
- **NumPy:** arrays, maths on whole arrays at once, shapes, masks
- **pandas:** tables of data, reading a CSV file, cleaning, filtering, grouping
- **JSON:** the shape data arrives in from apps and the web
- **Matplotlib:** line, bar, scatter and histogram charts, drawn from real runs
- `requests` (the web) and `pygame` (games) can't be run by the checker (no
  network, no window): see question 3 in STAGE5.md

**Stage 6: Automate the boring stuff** (detailed map: [STAGE6.md](STAGE6.md), proposed)
- Paths and tidying folders (`pathlib`, `shutil`), with before-and-after folder pictures
- Spreadsheets as text (`csv`), counting and grouping (`collections`)
- Finding patterns in text (`re`), dates, times and neat numbers (`datetime`, format specs)
- Logs and reports (`logging`), command-line tools (`sys.argv`, `argparse`, a first `match`)
- Projects: tidy my Downloads, a bill reminder, a log detective, a pocket spend tracker, the world's smallest autocomplete

**Stage 7: Python like the pros (reading real code)**
- **Closures:** a function made inside a function remembers its surroundings; `nonlocal` (without it, `count += 1` raises UnboundLocalError); the late-binding lambda trap at level 3.
- **Decorators:** `@shout` is just `greet = shout(greet)`; a decorator runs when `def` runs; a wrapper that forgets `return`; `functools.wraps`; `*args, **kwargs` wrappers; `@cache` with `cache_info()`; a call-counting decorator (counting steps, never timing). Decorator factories like `@repeat(3)` live in a `tools.py` module in `files`, so `main.py` stays short.
- **Decorators you already use:** `@property` with a setter that refuses bad values, `@classmethod` (`Order.from_text("chai x 3")`), `@contextmanager` (topic 38's `yield` meets `with`; topic 39 already built a context manager by hand with `__enter__` and `__exit__`, so this is the short way to the same thing), and `@dataclass` again from topic 21.
- **itertools and functools, the useful ones:** `chain`, `groupby` after sorting, `accumulate`, `pairwise`, `batched`, `partial`. Topic 38 already uses `count` and `islice`, and pandas' `groupby` (topic 47) is a different tool with the same name, so say so.
- **`match` in depth plus `enum`:** sequence, dict and class patterns, guards, the name-capture SyntaxError, `match` as a soft keyword. Stage 6 only teaches matching text and word lists.
- **Bigger programs:** abstract classes and `Protocol`, `__slots__`, packages of your own.
- **Engine:** almost none. Pick rules B023 (late binding) and the like; a pick's two snippets must print the same, so call each lambda inside the loop (ruff 0.17.8 still flags B023 there, checked).
- **Projects:** a cricket commentary bot (arcade: `match` on each ball, `batched` overs, a `@commentator` registry decorator), a streak tracker.

**Stage 8: Python talks to the world** It needs stage 7's decorators (`@app.get`, `@retry`) and stage 6's logging and command lines.
- **How the web talks:** client and server, `urllib.parse`, `http.HTTPStatus` (`HTTPStatus(418).phrase` is `I'm a Teapot`), 429 and rate limits, with no new library.
- **Asking an API with `requests`:** a `web` field of recorded pretend replies on reserved `.example` addresses (RFC 2606). Every listed reply must be used, and a call after the list runs out is an error (the `responses` library quietly repeats the last reply). The app shows them as "the website answers (pretend)". Polite code: retries with a stand-in `wait()`, backoff, keys from an `env` field whose values must start `demo-`.
- **A Flask app through its test client** (no server, no socket), tested with pytest; `app.run(` is refused. FastAPI only once it reaches 1.0.
- **Threads and async, light and late:** "threads return, the main thread prints"; a race forced with a `Barrier`; `gather` order; minimum gaps between sleeps. Deadlocks and frozen event loops are explained in words.
- **Engine:** pins (requests, responses, flask, werkzeug), a hidden `conftest.py` for faked web calls in pytest, concurrency code added to the 12-run check. Stage 6's network guard and clean environment are already in place.
- **The honest limit:** recorded replies check how code handles a reply, never what a real service sends today. Cards say "pretend" on the chit.

**Stage 9: First steps in machine learning** It builds straight on stage 5's pandas and charts.
- **A model by hand first,** in plain Python: the nearest past day, a k=3 vote as a trace card, a baseline that always guesses the average, a dict lookup that crashes on "dosa" (memorising isn't learning).
- **scikit-learn:** make, fit, predict; straight lines; neighbours and trees; training and testing; "when accuracy lies" (95% from always saying "ok", a DummyClassifier baseline); overfitting as a chart; getting data ready.
- **Today's AI in miniature,** in pure Python: tokens, next-word lists, softmax and temperature. Stage 6's autocomplete series is a first taste.
- **Engine (the heaviest yet, so settle it before writing):** pins for scikit-learn and scipy (about 150 MB on disk), a warm-up import, single-threaded BLAS (`OMP_NUM_THREADS=1`), a rule that rounds floats past 6 decimals (they differ by CPU), refusing runs that warn, refusing `fetch_*` datasets, a NumPy random-state check before and after the code (today's pattern misses `random_state`), and error_name for multi-line messages. The pack check would grow from about 15 s to about 95 s.
- **A decision for Aayush first:** scikit-learn imports run 38–52 characters (`from sklearn.model_selection import train_test_split`). That needs a layout rule (a dimmed import strip?) before any card is written.

**Order and swaps.** Stage 7, then 8, then 9. Stage 9 doesn't need stages 7 or 8, so it can swap with stage 8 if an AI hook matters more for the public launch, once its width rule and checker budget are settled.

**Other packs, not the Python path**
- **SQL pack (planned, not started: `content/packs/` holds only `python` today):** `sqlite3` from Python (`connect`, `?` placeholders, `commit`, `Row`, CSV into a table) fits there as a bridge topic, so stage 6 leaves it out. Injection, transactions and SQLite's history belong in that pack too.
- **DSA pack:** deep data structures and algorithms (planned; the trace card type was built to be shared with it).
- **Git pack:** possible later.
- **Still open for some stage:** Excel, PDF and Word files (openpyxl and friends; a card can't hold a binary file, so the code would build the workbook first), sending email (an `EmailMessage` can be built and printed, never sent), web scraping, GUI automation.

**Engine work these stages will need**
- CI installs NumPy, pandas and Matplotlib so the checker can run those cards.
- Chart cards: the checker runs the code, saves the chart as an image, and
  the card shows that image. Charts are real too, never drawn by hand.
- Internals cards print things that change between Python versions (sizes,
  reference counts, bytecode), so the checker pins one Python version and
  those cards say which.

