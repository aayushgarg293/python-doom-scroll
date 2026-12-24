# Python pack: stage 6, automate the boring stuff

This is the map for topics 52–60.

After stage 5 the reader can write programs, look inside Python, and crunch a table into a chart. What they haven't done yet is make Python do one of *their* chores. Stage 6 does that. It tidies a messy Downloads folder, reads the stall's CSV ledger, pulls PIN codes and amounts out of text, works out how many days are left before a bill is due, counts the errors in a log, and ends with a `python main.py Downloads --go` command of their own. Each tool is taught through the job it does.

Everything is in Python's standard library: `pathlib`, `shutil`, `csv`, `collections`, `re`, `datetime`, `logging`, `argparse`. There's nothing to install and nothing new to pin. Every result can still be checked: the folder before and after, the terminal text, the exit code. The writers work from this file, so make changes here first.

**Status:** proposed, waiting for Aayush (see the questions at the end). Four directions were drafted for stage 6 (Python's power tools, automate the boring stuff, Python talks to the world, first steps in machine learning) and scored by three judges. "Automate" won on beginner value and motivation, and it needs the least engine risk after "power tools". This map is "automate" with the best ideas grafted in from the other three. The rest becomes stages 7–9 (outlined in [PLAN.md](PLAN.md)).

## What stays the same

- **Cards:** one idea per card, in plain words. Explain any jargon the first time it appears.
- **Mix:** about 2/3 active cards and 1/3 teaching cards. Each topic gets one arcade boss card, and a try-it card comes last.
- **Levels:** level 2 cards, with harder cards and bosses at level 3.
- **Limits:** a fact every 5 cards. Code runs to 7 lines of 34 characters, or 12 lines on a try-it card. Notes (`files`) stay at 6 lines.
- **Names:** everyday Indian-flavoured data: `bill.pdf`, `IMG_2041.jpg`, the stall's `orders.csv`, a 6-digit PIN like 411001, a phone bill due on 16 March.
- **Never wrong.** Every folder picture, terminal line and date is what Python really printed. Nothing depends on the real clock, the real disk order or the real internet.
- **Speed:** standard-library cards run in about 40 ms each, so the pack check stays near today's ~15 seconds.

## Earlier topics this builds on

- **Topic 15 (files)** and the `files` field: `open`, `"w"` against `"a"`, FileNotFoundError. pathlib is the same job with less typing; link back rather than re-teach.
- **Topic 25's folder-size series** (`foldersize`) pretended a folder was a nested dict. Now it's a real folder.
- **Topic 12** (counting with a dict) becomes `Counter`; **topic 13** (tuples, unpacking) becomes `namedtuple`.
- **Topic 4** (f-strings) and **topic 27's** `f"{chai_count=}"` debugging trick lead into format specs (`:,.2f`, `:<6`).
- **Topics 14 and 28** (try/except, handling errors well) lead into `logging.exception`.
- **Topic 24's** `if __name__ == "__main__"` (used in 6 card files) is where a command-line tool starts.
- **Topic 42's log-reader series** (`logreader`) and **topic 46** (CSV with pandas): the log detective and the csv topic link back, and say when pandas is the better tool.

None of the pack's 1,644 cards uses `csv`, `pathlib`, `shutil`, `collections`, `re`, `datetime`, `logging`, `argparse`, `sys.argv` or `match` today (grepped), so all of it is new.

## What's new

### A sealed, steady run for every card (wave 23, first commit)

This fixes holes that exist today, whatever the stage. Two of them were found by the web and power drafts.

- **A clean environment.** Today `run_once` passes the whole `os.environ` to every card (`verify_cards.py`, line 312), so a card could print CI's variables. Cards will get only `PATH`, `LANG=C.UTF-8`, `TZ=UTC`, `COLUMNS=36` and `MPLBACKEND=Agg`, plus two folders:
  - `HOME` set to an empty folder of its own. It must not be the run folder: Matplotlib writes `.cache/matplotlib/` and `.config/matplotlib/` into `HOME` (checked), and those would show up in folder pictures.
  - `MPLCONFIGDIR` set to one shared folder, so Matplotlib's font list is built once (a chart card took 0.65 s with a fresh home and 0.50 s with the shared cache, measured).
- **No internet.** A short prelude refuses every socket connection except to the same machine. CI runners do have internet, so today a card that called a real website would pass in CI and drift later. Checked: `urllib.request.urlopen("https://example.com")` raises `URLError: <urlopen error cards can't reach the internet>`. A tiny `http.server` on 127.0.0.1 still serves `b'chai 15\n'`, which keeps stage 8's options open.
- **Fixed time zone and width.** `TZ=UTC`: `datetime.fromtimestamp(0)` printed `1970-01-01 00:00:00` here, and 05:30 under Asia/Kolkata. `COLUMNS=36` makes argparse wrap its help to fit a phone (below).
- **Checked against the whole pack.** All 1,644 cards' code, fixes, proofs, alts and befores (1,460 runs, 37 s on 8 workers in a prototype harness, not the checker's own timing) ran under the clean environment and the guard. **Not one output changed.** Two cards write a warning to the error stream that the card doesn't show: `py-questions-016` (pandas' chained-assignment warning) and `py-charts-013` (Matplotlib's "No artists with labels found to put in legend").
- **Refuse the run folder in output.** `Path.cwd()` printed `/tmp/card-numziaz6` here, a new name every run. Any output containing the run folder's or `HOME`'s path is refused: "print `.name` or a relative path".
- **A clock guard,** like the `time`/`timeit` ban. Refuse `.now(`, `.today(`, `utcnow`, `fromtimestamp`, `st_mtime`/`st_ctime`/`st_atime`/`getmtime`, `os.getpid`, `uuid1`/`uuid4`, and logging's `%(asctime)s`, `%(created)f`, `%(msecs)d`, `%(process)d` and `%(thread)d`. Twelve runs inside one second wouldn't catch these: `datetime.now().microsecond` gave 3 values in 3 runs, and `%(asctime)s` printed the wall clock. The error says: use a stand-in, `today = date(2026, 3, 14)  # pretend`.
- **Wider UNSTEADY.** Today's pattern misses set comprehensions and `frozenset`. A set comprehension of dates printed 6 different orders in 6 runs; one of words printed 4 in 6; a `frozenset` of words printed 4 in 6. Today's regex matches none of the three (checked).
- **error_name, fixed.** It takes the first word of the last error-stream line. On 3.13 it reads `re.PatternError` as `re.PatternError`, an argparse error as `main.py`, and `sys.exit('no milk')` as `no milk` (checked with a copy of the function). New rule: take the last unindented `Name: message` line and keep the last dotted part (`PatternError`). An argparse or `sys.exit` ending isn't a crash at all (see `exit`).

### Folder pictures: `files` with folders, and `folderAfter` (wave 23)

The stage's signature card, like memory pictures in stage 4 and charts in stage 5. The card shows the folder before the code runs and after it ends.

- **`files` learns folders.** A name may hold up to two folder levels (`Downloads/trip/beach.jpg`). A name ending in `/` is an empty folder, and `""` is an empty file where only the name matters. Empty files and folders are drawn as icons in a little tree and don't count toward the 2 notes; a card holds at most 8 entries in all. No separate `folder` field is needed.
- **`folderAfter`** is what the folder holds when the code ends: a sorted list, folders ending in `/`, leaving out `main.py` and `__pycache__`. The checker makes it itself, the way it makes `memory` and `chart`. A writer puts in `[]`, and the checker's error prints the real list. The tidy-by-type card ends with:
  ```json
  "folderAfter": ["Downloads/", "Downloads/docs/", "Downloads/docs/bill.pdf", "Downloads/docs/cv.pdf",
                  "Downloads/other/", "Downloads/other/song.mp3", "Downloads/pics/", "Downloads/pics/goa.jpg"]
  ```
  At most 10 entries and 3 levels.
- **The app** draws a cream "file explorer" panel in the poster style: folder and file icons drawn as doodles, coloured by kind (pdf sindoor, jpg peacock, csv mint, folders haldi), indented like a tree. The after-panel is added below. The app works out the difference itself: new entries get a +, and vanished ones fade with a strike-through. Nothing above it moves. A `FolderTree` component, beside `FileNotes`.
- **Where it shows:** under the code on syntax, quiz and true/false cards; after the answer on predict cards ("where does `goa.jpg` end up?"); on bug cards the broken run's folder is the symptom, and the fix must end differently, the way `chart` works. A bug card whose broken code crashes shows its `error` instead and stores no `folderAfter` (the fix's folder is told in the explanation).
- **Scrambled listings.** A folder doesn't list in name order. On ext4 it lists in hash order, and that order doesn't depend on how the files were made: five files made in forward and in reverse order both listed `mon, thu, wed, tue, fri` here. So 12 repeat runs can't catch a missing `sorted()`, but a learner's laptop would differ. Cards whose code lists a folder (`iterdir`, `glob`, `rglob`, `listdir`, `scandir`, `walk`, `copytree`, `make_archive`) run twice, with `os.listdir` and `os.scandir` returning names sorted, then reverse-sorted. If the output or `folderAfter` differs, the error is "lists a folder without sorting it". This is a real check, not a text pattern (power's "sorted() on the same line" rule would refuse correct code). Prototyped and checked:

  | Code | Result |
  |---|---|
  | `for p in Path("Downloads").iterdir(): print(p.name)` | caught |
  | `next(Path("Downloads").glob("*.pdf"))` | caught |
  | `glob.glob("Downloads/*.pdf")` | caught |
  | `os.walk("Downloads")` printing names | caught |
  | `make_archive`, then printing `namelist()` | caught (printed `['b.jpg', 'a.jpg', 'c.jpg']`) |
  | a `Counter` of suffixes with a tie | caught (`[('.jpg', 1), ('.txt', 1)]` one way, `.txt` first the other) |
  | `sorted(…iterdir())`, list then `.sort()`, `len(list(…glob()))`, `sorted(…rglob())` | passes |
  | `copytree`, and a move-by-type loop over `sorted(iterdir())` | passes |

  It costs one extra run for each of the stage's ~60 folder cards (about 40 ms each).

### Hidden warnings (wave 25)

A run that succeeds but writes Python's own `SyntaxWarning` to the error stream is refused. A learner typing the card would see the warning; the card wouldn't. The regex topic needs this: `re.findall("\d+", "table 12")` prints `['12']`, plus `main.py:2: SyntaxWarning: invalid escape sequence '\d'` on the error stream (checked). One exception: the worse snippet (`alt` or `code`) of a pick card whose `rule` is W605, since that warning is the card's point. Other error-stream text is a warning until wave 26 gives cards a way to show it. `VERSION_BOUND` learns `PatternError`: 3.13 raises `re.PatternError` where 3.12 says `re.error` (checked on both), so those cards carry `"version": "3.13"`.

### Terminal cards: `stderr`, `args` and `exit` (wave 26)

Logging, argparse and `sys.exit` all write to the error stream, which cards ignore today.

- **One ordered record of both streams.** The run replaces `sys.stdout` and `sys.stderr` with two writers that add to one list, tagged `out` or `err`, then runs the code as `main.py`. That gives the true order and which stream each line came from. Checked against `python -u main.py 2>&1` on 7 programs (default logging, `level=INFO`, argparse OK, argparse missing an argument, `sys.exit("no milk")`, a crash, a SyntaxWarning). The same text came out every time, apart from the folder names and the wrapper's own frame, which `clean_traceback` already trims. Separate pipes would lose the order (the power draft saw the warning jump before `start`); a merged pipe would lose which line is which.
- **Folders trimmed everywhere.** The record goes through `clean_traceback`'s folder trimming before it's compared, not only a crash's last lines: `logging.exception` prints a traceback in the middle of a run, and untrimmed it would show `File "/tmp/card-…/main.py"` and be refused by the run-folder rule. Trimmed, it shows `File "main.py", line 3`.
- **`output` / `answer`** hold the whole screen in order, as a terminal shows it. **`stderr`** holds the exact error-stream part, and the app tints those lines red (question 3). The checker refuses a card where a line appears in both streams, so the app can always tell which lines to tint. Example:
  ```python
  import logging
  print("start")
  logging.info("oven on")
  logging.warning("milk low")
  print("end")
  ```
  ```json
  "output": "start\nWARNING:root:milk low\nend", "stderr": "WARNING:root:milk low"
  ```
- **`args`**: the command-line words. The card shows `$ python main.py 3 --tip 5`, and the code runs as `main.py` with `sys.argv` set. Without it, `sys.argv` is `['-c']` (checked), and argparse would call the program `-c`.
- **`exit`**: the code ends on purpose with this exit code and no traceback. argparse's errors give 2, and `sys.exit("no milk")` gives 1 (both checked). Today any non-zero exit counts as a crash.
- **Help fits a phone.** With `COLUMNS=36`, argparse wraps to 34 characters (it keeps 2 spare): the tip tool's `--help` is 30 wide, against 48 at 80 columns, and a usage line too long for 34 wraps with its remainder indented 15 spaces under `main.py` (checked). Its wording changed in 3.13 (3.12 prints `-t TIP, --tip TIP`, 3.13 prints `-t, --tip TIP`; checked), so help and usage text joins `VERSION_BOUND`. argparse's one-line errors can't wrap (`main.py: error: argument cups: invalid int value: 'three'` is 57 characters), so the terminal block wraps them, as it already does for tracebacks.
- **Pick cards compare the screen**, so a logging pick works: `logging.warning(f"sold {cups} cups")` and `logging.warning("sold %d cups", cups)` both show `WARNING:root:sold 3 cups`. A SyntaxWarning on the worse snippet is left out of that comparison, since it's exactly what rule W605 is about.
- **The stderr guard becomes strict:** a clean run that writes to the error stream without a `stderr` field is an error. Library warnings stay warnings, which covers the two existing cards above.
- **App:** TerminalBlock learns a `$ python main.py …` prompt line, red error-stream lines and an "exit code 2" footer.

### A width rule for imports (wave 24)

Some everyday imports are a little over 34 characters: `from collections import defaultdict` is 35, and `from datetime import datetime as dt` is 35. None of today's 1,136 code cards has a line over 34. Rule: an `import` or `from … import` line may run to 36 characters without a warning; every other line keeps 34. `from datetime import date, timedelta` (36) is better split into two lines anyway.

### Not now: a frozen "today"

Date cards use stand-ins (`today = date(2026, 3, 14)  # pretend`), and the clock guard refuses the real clock. The automate draft prototyped a `today` field that swaps `datetime.date` and `datetime.datetime` for look-alikes, but `now(tz)` was still wrong, and library code might not see the swap. Add it later, only if stand-ins feel awkward in daily use.

### Pick rules

The checker already adds a card's named rule to ruff's `--select`. These all fire on ruff 0.17.8 (the pin, which the checker runs with `--preview`; PLW1514 and FURB101 are preview rules and fire only with it), and the better snippet passes: **PTH118** (`p = os.path.join("pics", "a.jpg")` against `Path("pics") / "a.jpg"`), **PTH110** (`os.path.exists`), **PTH208** (`os.listdir` against `iterdir`), **W605** (`"\d+"` against `r"\d+"`), **G004** (`logging.warning(f"sold {n} cups")` against `logging.warning("sold %d cups", n)`), **PLW1514** (`open()` without `encoding=`), **FURB101** (a `with open("menu.txt") as f:` block that does `menu = f.read()`, against `note.read_text("utf-8")`; it does **not** fire on a bare `open("menu.txt").read()`, checked). Mind the width: `print(os.path.join("photos", "goa.jpg"))` is 40 characters and `with open("orders.csv", encoding="utf-8") as f:` is 46, so use short names, a variable, or split the call over two lines (`with open("orders.csv",` / `          encoding="utf-8") as f:`, 33).

## Traps for writers (checked on Python 3.13.18)

- **List a folder, not `.`.** A card that runs as `main.py` (traceback, trace, memory, and from wave 26 every `args` card) has `main.py` in its run folder, and a card importing its own `.py` file gets `__pycache__/` too. A learner's real folder holds their script as well. So folder cards put their files in `Downloads/` (or `bills/`) and list that; `folderAfter` already leaves those two out, printed listings don't.
- **Always sort a folder listing.** `iterdir`, `glob`, `rglob`, `os.listdir`, `os.walk` and a zip's `namelist()` come out in the disk's order. Here, `iterdir` gave `bill.pdf, song.mp3, goa.jpg, cv.pdf`. The scramble check refuses any card that forgets, including a `Counter` of suffixes with a tie.
- **Linux and Windows differ, and the checker runs Linux.** On Windows, `[Path("cv.pdf")]` shows `WindowsPath('cv.pdf')`, not `PosixPath('cv.pdf')`, and paths print with `\`. Renaming onto an existing file silently replaces it on Linux and macOS (checked: `b.txt` then read `new`), but raises FileExistsError on Windows. `*.pdf` doesn't find `Bill.PDF` on Linux (`case_sensitive=False` fixes it, Python 3.12+). Error texts differ too: `[Errno 39] Directory not empty` is Linux's wording. Print `.name` or `str(p)`, and say the Windows difference in the body. Never claim what Windows prints as checked.
- **`shutil.move` into a folder that doesn't exist renames the file.** `shutil.move("goa.jpg", "pics")` printed `pics` and left a file named `pics` with no extension. That makes a perfect bug card, with the folder picture as the symptom.
- **A non-raw regex can fail silently or noisily.** `"\d+"` works but warns on the error stream (now refused). `"\bchai\b"` doesn't warn: `\b` is a backspace character, so `re.findall` returns `[]`. Always write `r"…"`.
- **`findall` with a group returns only the group:** `re.findall(r"(\d+)\(", "Virat 82(53), Rohit 45(30)")` gives `['82', '45']`. With two groups it returns tuples.
- **A Match object prints without an address,** so it's fine as output: `<re.Match object; span=(11, 16), match='98200'>`.
- **csv gives text, always.** `row["qty"]` is `'3'`. `total += row["qty"]` raises `TypeError: unsupported operand type(s) for +=: 'int' and 'str'`.
- **Open CSV files for writing with `newline=""`.** The file really holds `'chai,3\r\n'`, and without `newline=""` Windows gets blank lines between rows.
- **Dates:** a list shows `[datetime.date(2026, 3, 15)]`, while `print(due)` shows `2026-03-15`. `.weekday()` counts Monday as 0 (15 March 2026 gives `6`; `.isoweekday()` gives `7`). `timedelta.seconds` ignores whole days: a 32-hour trip prints `1 day, 8:00:00` and `.seconds // 3600` is `8`. Use `total_seconds()` (`32.0` hours).
- **No real clock.** Write `today = date(2026, 3, 14)  # pretend` and say so in the body. The clock guard refuses `today()` and `now()`.
- **Time zones on Windows:** `zoneinfo` reads the computer's time-zone list, which Windows doesn't have; there it needs `pip install tzdata` first, or `ZoneInfo("Asia/Kolkata")` raises ZoneInfoNotFoundError. Say so in the body of the first zone card. Use zones whose rules haven't changed for decades (India, the UK), so a new tz database can't change a card.
- **`:,` writes millions, not lakhs:** `f"{1500000:,}"` is `1,500,000`, never `15,00,000`. A good quiz.
- **Logging only sets itself up once.** After a first `logging.warning(...)`, a later `basicConfig(level=logging.INFO)` does nothing: `INFO` stays hidden. A named logger with no setup prints only the message (`skipped cv.pdf`), and the root logger prints `WARNING:root:skipped cv.pdf`.
- **Long lines.** Paths, date formats and regexes run long. Habits: `here = Path(".")` at the top, `FMT = "%d/%m/%Y"` as a name, `from datetime import datetime as dt`, and `basicConfig(` split over two lines.
- **Errors raised deep inside the standard library** (pathlib, csv, re) have traceback frames in Python's own files, whose line numbers change between 3.13 patch releases. Use `error`, not `traceback`, for those cards.
- **Destructive try-it cards** (rename, move, delete) always start as a dry run and say "on a copy of the folder".

## The waves

| Wave | Topics | Cards (approx.) | Engine work |
|---|---|---|---|
| 23 | 52 Paths, 53 Tidying folders | 48 | clean environment and network guard, TZ/COLUMNS, run-folder refusal, clock guard, wider UNSTEADY, error_name fix (one commit, whole pack rechecked); folders in `files`, `folderAfter`, scrambled listings, `FolderTree` |
| 24 | 54 Spreadsheets as text, 55 Counting & grouping | 46 | import-line width rule |
| 25 | 56 Finding patterns, 57 Dates, times & neat numbers | 56 | hidden-warning guard (W605 picks exempt), `PatternError` stamp |
| 26 | 58 Logs & reports, 59 Command-line tools | 48 | terminal record, `stderr`, `args`, `exit`, argparse stamp, TerminalBlock |
| 27 | 60 Stage 6 projects (5 series) | 36 | none |

Each wave also adds 8 facts. That's about 234 path cards, 40 facts and a stage cover, taking the pack from 1,644 to about **1,919 cards**. Rows marked 7a, 21a and so on were added in review; renumber them when the topic is written. If wave 23 runs long, `folderAfter` can follow in wave 24: topic 53's cards print sorted lists until then, and gain their pictures afterwards.

Topic ids: `paths`, `tidying`, `csvfiles`, `counting`, `regex`, `dates`, `logs`, `cli`, `projects6`. Series ids: `tidydownloads`, `billreminder`, `logdetective`, `pocketspend`, `autocomplete`.

---

## 52. Paths: where files live (~24 cards; haldi, peacock, sindoor)

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | syntax | A path is a file's address: `Path("bills/march.pdf")` has `.name` `march.pdf`, `.stem` `march`, `.suffix` `.pdf`, `.parent` `bills` | Cutting names up by hand |
| 2 | syntax | `/` joins paths: `Path("Downloads") / "goa" / "beach.jpg"` prints `Downloads/goa/beach.jpg`; `.parts` is `('Downloads', 'goa', 'beach.jpg')` | |
| 3 | predict | `home + "/goa.jpg"` is an Error: `TypeError: unsupported operand type(s) for +: 'PosixPath' and 'str'` | Gluing paths with `+` |
| 4 | bug | With plain text, `folder + "mon.txt"` makes `billsmon.txt` | The missing slash |
| 5 | predict | A loop keeping `.suffix == ".jpg"` prints only `a.jpg`, because `b.JPG`'s suffix is `.JPG`; `.suffix.lower()` keeps both | Case |
| 6 | quiz | `Path("backup.tar.gz")`: `.suffix` is `.gz`, `.stem` is `backup.tar`, `.suffixes` is `['.tar', '.gz']` | |
| 7 | truefalse | "`print([Path("cv.pdf")])` shows `cv.pdf`." False: `[PosixPath('cv.pdf')]` (`WindowsPath` on Windows), so print `.name` | |
| 8 | syntax | Look before you touch: `.exists()`, `.is_dir()` on a note and a folder print `True`, `True`, `False` | |
| 9 | syntax | `write_text("chai")` writes the whole file and returns `4`, the number of characters; `read_text()` reads it back (topic 15's `open`, shorter) | |
| 10 | predict | `read_text().splitlines()` gives `['chai', 'vada']`, with no `\n` | The `\n` from topic 15 |
| 11 | bug | `Path("photos/2026").mkdir()` raises `FileNotFoundError: [Errno 2] No such file or directory: 'photos/2026'`; the fix `parents=True` makes both levels (the symptom is the error, so no `folderAfter`; the explanation says the fix ends with `photos/`, `photos/2026/`) | |
| 12 | predict | `mkdir` twice: `FileExistsError: [Errno 17] File exists: 'bills'`; `exist_ok=True` | Running a script twice |
| 13 | quiz | `stat().st_size` of a note holding `"Rs 450\n"` is `7` bytes | |
| 14 | truefalse | "`.unlink()` sends a file to the Recycle Bin." False: it's gone for good; `missing_ok=True` skips a missing one | Deleting without a second thought |
| 15 | predict | `rmdir` on a folder with a file inside: `OSError: [Errno 39] Directory not empty: 'old'` (Linux's wording) | |
| 16 | syntax | New names without cutting text: `with_suffix(".csv")` gives `report.csv`, `with_stem("report_old")` gives `report_old.txt` | |
| 17 | quiz | `PureWindowsPath("C:/Users/riya/cv.pdf")` prints `C:\Users\riya\cv.pdf`: pathlib writes the slashes for you | |
| 18 | pick | PTH118: `os.path.join("photos", "goa.jpg")` against `Path("photos") / "goa.jpg"`; both print `photos/goa.jpg` | |
| 19 | pick | PTH110: `os.path.exists` against `Path.exists` | |
| 20 | truefalse | "`Path(\"bill.pdf\")` means the bill beside my script." False: a relative path starts from the folder the terminal is in when you run the program (`Path.cwd()`), which needn't be the script's folder. No proof and no printed path (the checker refuses its run folder in output) | Running a script from another folder |
| 21 | predict | `Path("missing.txt").read_text()`: `FileNotFoundError: [Errno 2] No such file or directory: 'missing.txt'` (callback to topic 15) | |
| 22 | boss (arcade, predict) | `Downloads/IMG_2041.JPG`: `.parent` and `.stem` give `Downloads IMG_2041`, and `with_suffix(".jpg").name` gives `IMG_2041.jpg` | |
| 23 | try-it | List a real folder of yours, sorted, with each file's size | |

## 53. Tidying folders: list, sort, rename, move (~24 cards; mint, neel, gulabi; folder pictures start here)

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | syntax (folder) | `sorted(Path("Downloads").iterdir())` lists a folder: `bill.pdf`, `cv.pdf`, `goa.jpg`, `song.mp3` (print `.name`) | |
| 2 | truefalse | "A folder lists its files in name order." False: unsorted, they come in whatever order the disk keeps them, which differs between computers (the card names no order, since none can be checked). Always `sorted()` | Trusting the order |
| 3 | syntax | `sorted(box.glob("*.pdf"))`, with `box = Path("Downloads")`, finds `bill.pdf`, `cv.pdf` | |
| 4 | predict | `glob` against `rglob` with a `trip/` subfolder: `1` then `2` | Missing files in subfolders |
| 5 | truefalse | "`*.pdf` finds `Bill.PDF`." False on Linux and Mac (true on Windows); `glob("*.pdf", case_sensitive=False)` gives `['Bill.PDF', 'cv.pdf']` everywhere | |
| 6 | predict | `sorted(["img10.jpg", "img9.jpg"])` is `['img10.jpg', 'img9.jpg']`: text order. Name files with `f"img{9:03}.jpg"`, which gives `img009.jpg`. First `:03` in the pack: the body explains it ("pad with zeros to 3 digits"); topic 57 gathers the other format specs | Number order against text order |
| 7 | syntax (folderAfter) | Rename: `IMG_2041.jpg` becomes `goa_beach.jpg`, and the old path's `.exists()` is now `False` | |
| 8 | truefalse | "Renaming onto a name that's taken asks first." False: on Linux and Mac it silently replaced `b.txt` (which then read `new`); Windows raises FileExistsError. Check `dest.exists()` first | Losing a file |
| 9 | syntax (folderAfter) | Skip when the name is taken: prints `skip: old/cv.pdf`, and nothing moves | |
| 10 | bug (folderAfter) | `shutil.move("goa.jpg", "pics")` with no `pics/` folder turns the photo into a file named `pics`. The fix makes the folder first and ends with `pics/goa.jpg` | Moving into a folder that isn't there |
| 11 | syntax (folderAfter) | The Downloads job: a dict of suffix to folder (`.pdf` to docs, `.jpg` to pics, anything else to other), `mkdir(exist_ok=True)`, `shutil.move` | |
| 12 | quiz | Where does `song.mp3` end up? `other/` | |
| 13 | syntax (folderAfter) | A dry run: with `go = False` it prints `move bill.pdf -> docs/` and `move cv.pdf -> docs/`, and the folder is unchanged | Running a mover before checking it |
| 14 | predict (folderAfter) | Batch rename with `enumerate(sorted(glob("IMG_*")), 1)` and `f"goa_{n:03}.jpg"`: `IMG_2039.jpg -> goa_001.jpg` first | |
| 15 | syntax | A free name: a `while name.exists():` loop finds `photo (2).jpg` | |
| 16 | quiz (folderAfter) | `shutil.copy`, `copytree`, `move`, `rmtree`: which can't be undone? The code: `notes/` holds `a.txt` and `b.txt`; `copytree("notes", "backup")`, `copy("notes/a.txt", "a.txt")`, `rmtree("notes")`. The folder ends `a.txt`, `backup/`, `backup/a.txt`, `backup/b.txt` (checked) | `rmtree` asks nothing |
| 17 | quiz | Which of these needs `sorted()`? (`iterdir`, `rglob`, `len(list(glob(...)))`: only the count doesn't) | |
| 18 | order | The four steps of a tidy script, as print lines: list, decide, make the folder, move | |
| 19 | trace | A renaming loop over two photos, watching `n` and `new`; the last row is `2`, `'goa_2.jpg'`. Keep `new` a text name (`f"goa_{n}.jpg"`): a Path's `repr()` is `PosixPath('goa_2.jpg')`, too wide for a cell and different on Windows | |
| 20 | pick | PTH208: `print(sorted(os.listdir(box)))` against `names = sorted(box.iterdir())` / `print([p.name for p in names])` (a one-line `sorted(p.name for p in …)` is 45 characters); both print `['bill.pdf', 'cv.pdf', 'goa.jpg', 'song.mp3']` | |
| 21 | boss (arcade, predict) | Which folder does each of five files end up in? (the move-by-type picture) | |
| 22 | try-it | Tidy a **copy** of your Downloads folder, dry run first | |

## 54. Spreadsheets as text: the csv module (~22 cards; cobalt, haldi, peacock)

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | predict | `split(",")` on the line `"masala, chai",15` gives `['"masala', ' chai"', '15']` | Splitting by hand |
| 2 | syntax | `csv.reader` reads it right: `['masala, chai', '15']` | |
| 3 | syntax | Every row is a list of **text**: `['chai', '3', '15']` | |
| 4 | bug | `total += row["qty"]` raises `TypeError: unsupported operand type(s) for +=: 'int' and 'str'`; with `int()` it prints `5` | Adding text |
| 5 | predict | `next(rows)` takes the header off first: it prints `['item', 'qty', 'price']`, then the loop counts `2` rows, not 3 | Counting the header as data |
| 6 | syntax | `DictReader` gives each row as a dict: `{'item': 'chai', 'qty': '3', 'price': '15'}` | |
| 7 | predict | A header written `item, qty` (with a space) gives `{'item': 'chai', ' qty': ' 3'}`, so `row["qty"]` is `KeyError: 'qty'`; `skipinitialspace=True` fixes it | |
| 8 | predict | A short row fills the gap with `None`: `{'item': 'chai', 'qty': None}` | |
| 9 | quiz | A blank line comes out of `reader` as `[]`, and `DictReader` skips it (2 rows, not 3) | |
| 10 | predict | A semicolon file reads as `[['item;qty'], ['chai;3']]` until `delimiter=";"` | Files saved by Excel in Europe |
| 11 | truefalse | "Excel's CSV files always read cleanly." False: a hidden mark at the start makes the first key `'\ufeffitem'`; `encoding="utf-8-sig"` fixes it (checked). The note's text starts with `\ufeff` in the JSON, which the checker writes out as the real mark; the app's note doesn't show it, so the body says it's there | |
| 12 | syntax | `csv.writer` adds quotes for you: `"masala, chai",15` and `"say ""hi""",2` | Writing commas by hand |
| 13 | syntax | `newline=""` when writing: the file really holds `'chai,3\r\n'` | Blank lines between rows on Windows |
| 14 | predict | `DictWriter` with a missing key writes `vada,`, and an extra key raises `ValueError: dict contains fields not in fieldnames: 'qty'` | |
| 15 | syntax | Add today's row with `"a"`; the file grows to 4 rows (topic 15's `"a"` against `"w"`) | Wiping the ledger with `"w"` |
| 16 | quiz | How many cells in `a,"b,c",d`? `3`: `['a', 'b,c', 'd']` | |
| 17 | pick | PLW1514: `open("orders.csv")` against `open("orders.csv", encoding="utf-8")`, split over two lines to fit | |
| 18 | pick (judgement) | csv against pandas for a 3-line file, with a callback to topic 46: both print the same total (`5`); which is simpler here? | Reaching for pandas every time |
| 19 | boss (arcade, predict) | Count the cells in a row with quoted commas and quotes inside quotes | |
| 20 | try-it | An `expenses.csv` that grows by one row each run and prints the total | |

## 55. Counting & grouping: the collections module (~24 cards; gulabi, mint, sindoor)

Grafted from the power draft: it replaces the thin Counter section automate had inside "logs".

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | bug | Counting into a plain dict with `counts[item] += 1` raises `KeyError: 'chai'` | The first `+= 1` on a missing key |
| 2 | syntax | `Counter(orders)` prints `Counter({'chai': 3, 'vada': 2, 'dosa': 1})`, biggest first | |
| 3 | predict | `most_common(1)` gives `[('chai', 2)]`, and a missing key gives `0`, not a KeyError | |
| 4 | truefalse | "In a tie, `most_common` puts them in alphabetical order." False: first seen wins. `Counter("vada chai vada chai dosa".split()).most_common()` is `[('vada', 2), ('chai', 2), ('dosa', 1)]`; proof `print(c.most_common(1)[0][0] == "chai")` | |
| 5 | syntax | Counter maths: Monday + Tuesday is `Counter({'chai': 3, 'dosa': 3, 'vada': 1})`; minus drops zeros: `Counter({'chai': 1, 'vada': 1})` | |
| 6 | predict | `.update(["vada", "chai", "dosa"])` on `Counter(chai=2)` adds more: `Counter({'chai': 3, 'vada': 1, 'dosa': 1})`, and `.total()` gives `5` | |
| 7 | predict | A Counter of a folder's suffixes: `[('.jpg', 2), ('.txt', 1)]` (callback to topic 53) | |
| 8 | pick (judgement) | Counting by hand with `.get(w, 0) + 1` against `dict(Counter(words))`; both print `{'chai': 2, 'is': 1, 'hot': 1}` | |
| 9 | bug | Grouping files in a plain dict: `groups[kind].append(f)` raises `KeyError: 'pdf'` | |
| 10 | syntax | `defaultdict(list)` makes the empty list for you | |
| 11 | predict | It prints `defaultdict(<class 'list'>, {'pdf': ['cv.pdf', 'b.pdf'], 'jpg': ['a.jpg']})`; `dict(groups)` prints plainly | Surprise at the print |
| 12 | truefalse | "Just reading a missing key changes nothing." False: `runs["virat"]` gives `0`, and then `len(runs)` is `1` | |
| 13 | syntax | `namedtuple("Seat", "coach number")`: `Seat(coach='S4', number=32)`, read by name or position: `S4 32` | `s[1]`: which one was that? |
| 14 | bug | `s.number = 33` raises `AttributeError: can't set attribute` | Changing a tuple |
| 15 | syntax | `_replace` makes a changed copy and leaves the original alone; it still unpacks like a tuple (topic 13) | |
| 16 | quiz | namedtuple, `@dataclass` (topic 21) or dict: which fits a train seat? | |
| 17 | syntax | `deque(maxlen=3)` keeps the last 3 balls: `deque([1, 0, 6], maxlen=3)` | Slicing a growing list |
| 18 | predict | A queue at the counter: `popleft()` serves `Dev`, leaving `deque(['Riya', 'Ravi', 'Anu'])` | |
| 19 | predict | `rotate(-1)` passes the turn: `deque(['Riya', 'Ravi', 'Anu'])` becomes `deque(['Ravi', 'Anu', 'Riya'])` | |
| 20 | quiz | Why a list's `pop(0)` gets slow on a long line (every item shifts along; said in words) | |
| 21 | boss (arcade, predict) | The two most common words in `"Chai, hot chai. Vada! HOT chai"`, lower-cased and cleaned with `.strip(",.!")` (regex is the next topic): `[('chai', 3), ('hot', 2)]` | |
| 22 | try-it | A word counter for a text file of your own | |

## 56. Finding patterns: regular expressions (~28 cards; neel, haldi, cobalt)

One topic, not automate's two: groups, `findall` with groups, `sub` and greedy against lazy stay; the rest is cut.

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | quiz | Try string methods first: `.lower().endswith(".jpg")` is `True`, `.removeprefix("IMG_")` gives `2041.JPG` | Regex for everything |
| 2 | syntax | `re.search(r"\d+", msg)` on `msg = "Call Ravi, 98200"` finds the first number: `<re.Match object; span=(11, 16), match='98200'>`, and `.group()` is `98200` | |
| 3 | bug | No match means `None`: `.group()` raises `AttributeError: 'NoneType' object has no attribute 'group'` | Assuming it matched |
| 4 | syntax | Check before you use it: `m = re.search(...)`, then `if m:` prints `12`. (The `:=` shortcut, `if m := re.search(...)`, is new to the reader; the pack only mentions it in the Guido fact, `py-history-024`. Leave it out, or give it its own card after this one) | |
| 5 | predict | `findall` finds them all: `['15', '20', '60']`; with `int()` they add up to `95` | |
| 6 | predict | `\d` against `\d+` on `Room 42`: `['4', '2']` against `['42']` | Forgetting `+` |
| 7 | predict | `\d{6}` on `Pune 411001, flat 12` gives `['411001']`, where `\d+` also finds `'12'` | |
| 8 | predict | `.` means any character: `c.t` finds `['cat', 'cut', 'c.t']`; `c\.t` finds only `['c.t']` | |
| 9 | bug | An unescaped dot: `r"5.0"` also matches `520` (`['5.0', '520']`) | |
| 10 | syntax | Character sets: `[A-Z]\w*` picks the names `['Riya', 'Ravi', 'Pune']` | |
| 11 | predict | `colou?r` finds `['color', 'colour']` | |
| 12 | predict | Word edges: `cat` on `cat concat` finds two; `\bcat\b` finds one | |
| 13 | truefalse | "`re.match` finds 42 in `Room 42`." False: it only looks at the start (`None`); `search` finds it | `match` against `search` |
| 14 | syntax | `fullmatch(r"[6-9]\d{9}", n)`: a phone number is `True`, `98200` is `False` | Half a number passing |
| 15 | syntax (stdin) | Ask until it's six digits: typing `12a` gets `Six digits, please`, then `411001` gets `Saved 411001` | |
| 16 | pick | W605: `"\d+"` against `r"\d+"` (the plain one warns) | |
| 17 | predict | Non-raw `"\bchai\b"` quietly finds `[]`; the raw one finds `['chai']` | Silent failure |
| 18 | syntax | Groups: `(\w+) wants (\w+)` on `riya wants chai` gives `chai` and `('riya', 'chai')` | |
| 19 | predict | `findall` with two groups gives tuples: `[('chai', '3'), ('vada', '2')]`, and with one group only the group: `['82', '45']` | Expecting the whole match |
| 20 | syntax | Named groups: `(?P<runs>\d+)` on `Virat 82(53)` gives `82` and `{'runs': '82', 'balls': '53'}` | |
| 21 | predict | Greedy against lazy: `<b>(.*)</b>` gives `['chai</b> and <b>vada']`, `.*?` gives `['chai', 'vada']` | |
| 22 | syntax | `re.sub(r"\d{4} ", "**** ", …)` masks a card number: `Card **** **** **** 4444`; `re.sub(r" +", " ", …)` squashes spaces: `too many spaces` | |
| 23 | predict | `re.sub` with a function doubles every price: `chai 30 vada 40` | |
| 24 | syntax | `re.split(r"[,;]\s*", ...)` gives `['chai', 'vada', 'dosa']`; `re.I` finds `['Chai', 'CHAI', 'chai']` | |
| 25 | predict | `Rs.\d+` also matches `Rs 20` and `Rsx30`; `re.escape("Rs.15")` gives `Rs\.15` | |
| 26 | bug (stamp 3.13) | An unclosed bracket: `re.PatternError: missing ), unterminated subpattern at position 0` | |
| 27 | boss (arcade, predict) | Bank-SMS lines in a note: `12/03 450` and `14/03 1200` (`[\d,]+` then `.replace(",", "")`) | |
| 28 | try-it | Pull every amount out of a bill text and total it | |

## 57. Dates, times & neat numbers (~28 cards; sindoor, peacock, mint; calendar-history cards wear zine)

Format specs and the lakh quiz come from the power draft.

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | syntax | `date(2026, 3, 15)` prints `2026-03-15`, but inside a list it shows `[datetime.date(2026, 3, 15)]` | |
| 2 | predict | `due - today` gives `14 days, 0:00:00`, and `.days` gives `14` | |
| 3 | predict | `date(2026, 1, 31) + timedelta(days=30)` is `2026-03-02` | Adding to the day number by hand |
| 4 | bug | `date(2026, 1, 31).replace(month=2)` raises `ValueError: day is out of range for month` | Months have no fixed length |
| 5 | truefalse | "29 February 2024 plus one year is 28 February 2025." False: `replace(year=2025)` is the same ValueError | |
| 6 | quiz | 15 March 2026: `.weekday()` is `6` (Monday is 0), `.isoweekday()` is `7`, `%A` is `Sunday` | |
| 7 | syntax | `strftime`: `05/03/2026`, `05 Mar 2026`, and in an f-string `f"{d:%A %d %B}"` gives `Thursday 05 March` | |
| 8 | syntax | `strptime("15/03/2026", "%d/%m/%Y")` gives `2026-03-15 00:00:00`, and `.date()` gives `2026-03-15` | |
| 9 | predict | The wrong format: `ValueError: time data '2026-03-15' does not match format '%d/%m/%Y'` | |
| 10 | bug | `sorted()` on dd/mm/yyyy text gives `['02/04/2026', '15/03/2026', '28/02/2026']`: April first | Sorting date text |
| 11 | syntax | ISO dates sort right as text: `['2026-02-28', '2026-03-15', '2026-04-02']`, so name files `2026-03-15_bill.pdf` | |
| 12 | quiz | Train times: `%H:%M` gives `18:30`; what does `%I:%M %p` give? `06:30 PM` | |
| 13 | predict | A 32-hour trip prints `1 day, 8:00:00`; `.seconds // 3600` is `8`, and `total_seconds() / 3600` is `32.0` | `.seconds` ignores days |
| 14 | predict | `strptime("06:45", "%H:%M")` gives `1900-01-01 06:45:00` | |
| 15 | syntax | A pretend today, `today = date(2026, 3, 14)  # pretend`, gives `6 days to pay`. The body says why cards never use the real date | |
| 16 | quiz | Why cards say "pretend it's 14 March" instead of asking for today's date | |
| 17 | truefalse | "2100 is a leap year." False: `calendar.isleap(2100)` is `False`, while 2028's February has `29 days, 0:00:00` | Every 4 years, always |
| 18 | syntax | `calendar.month(2026, 3)` prints a little 20-character calendar. The text already ends with a newline, so plain `print` adds a blank last line; use `print(…, end="")` | |
| 19 | truefalse (zine) | "Python's calendar shows the 11 days Britain skipped in September 1752." False: `calendar.month(1752, 9)` shows every day from 1 to 30 | |
| 20 | syntax | Time zones: 09:00 in India is `2026-03-15 09:00:00+05:30`, and `03:30:00+00:00` in London (`zoneinfo`) | |
| 21 | predict | A time with a zone minus one without: `TypeError: can't subtract offset-naive and offset-aware datetimes` | |
| 21a | syntax | Tuples compare item by item, and the first difference decides: `(3, 14) < (12, 25)` is `True`, and so is `(12, 23) < (12, 25)`. New to the pack (nothing compares tuples yet), and the age card needs it | |
| 22 | predict | An age with a tuple comparison: born 25 Dec 2008, on 23 Dec 2026 it's `17`, not 18 | Subtracting years only |
| 23 | syntax | Format specs for numbers (one idea: how many decimals): `:.2f`, `:,.2f` and `:.1%` give `1234.50`, `1,234.50` and `7.5%`; `:03d` gives `007` (topic 53's `:03`) | Rounding by hand for display |
| 23a | syntax | Format specs for width: `:<6`, `:^8` and `:>10.1f` give `[chai  ]`, `[  chai  ]` and `[    1234.5]`, ready for topic 58's lined-up report | |
| 24 | quiz | `f"{1500000:,}"` writes `1,500,000`, never lakh style `15,00,000` | |
| 25 | predict | `=` and a format spec together: `price = 12.5`, then `f"{price = :.2f}"` prints `price = 12.50`. (Topic 27 already has `f"{chai_count * price=}"`, `py-debugging-007`, so the sums version would repeat it) | |
| 26 | boss (arcade, predict) | Count the days to three bills, with one already overdue | |
| 27 | try-it | Days until your birthday, from a pretend today you type in | |

## 58. Logs & reports (~22 cards; haldi, gulabi, neel; terminal cards from here)

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | predict (files) | A `server.log` note: how many lines hold `" ERROR "`? `2` (callback to topic 42's log reader) | |
| 2 | syntax | Logging instead of print: five levels, DEBUG < INFO < WARNING < ERROR < CRITICAL | Print debugging left in |
| 3 | predict (terminal) | `print`, `logging.info`, `logging.warning`, `print`: the screen is `start` / `WARNING:root:milk low` / `end`. INFO is hidden by default, and the warning line is red | Expecting INFO to show |
| 4 | predict (terminal) | After `basicConfig(level=logging.INFO)`, which lines show? `INFO:root:oven on`, `ERROR:root:no chai left` | |
| 5 | syntax (terminal) | `format="%(levelname)s %(message)s"`: `WARNING low stock: chai` | |
| 6 | predict (terminal) | `basicConfig(level=logging.INFO)` after the first log call does nothing: only `WARNING:root:first` and `done` show. (Not a bug card: the fix moves a line, and a bug card's fix changes one line in place; `force=True` would fit but runs past 34 characters) | Setting up logging late |
| 7 | predict | `basicConfig()`, then `basicConfig(level=logging.DEBUG)`: the second is ignored, and `getLogger().level` is `30` (WARNING). If the first had set `level=logging.INFO` it would be `20` (checked) | |
| 7a | bug | `basicConfig(level="info")` raises `ValueError: Unknown level: 'info'`; the fix `level="INFO"` works, since level names are capitals | Lower-case level names |
| 8 | predict (terminal) | A named logger with no setup at all shows only `skipped cv.pdf`; with `basicConfig(format="%(name)s: %(message)s")` it's `tidy: skipped cv.pdf` | |
| 9 | syntax (folderAfter) | Logging to `stall.log`, then reading it back: `WARNING:milk low`, `ERROR:till jammed` | |
| 10 | syntax (terminal) | `logging.exception` inside `except` adds the whole traceback, and the program carries on: `still running` | Logging the error, losing the why |
| 11 | truefalse | "Logging writes to the same place as `print`." False: it writes to the error stream, unless `basicConfig(stream=sys.stdout, …)` sends it to the output stream (then `INFO:root:started` isn't red) | |
| 11a | truefalse | "After `basicConfig(level=logging.INFO)`, `logging.debug` lines show." False; proof `print(logging.getLogger().isEnabledFor(logging.DEBUG))` | |
| 12 | pick | G004: `logging.warning(f"sold {n} cups")` against `logging.warning("sold %d cups", n)` (with `cups` they're 36 and 37 characters); both show `WARNING:root:sold 3 cups` | |
| 13 | quiz | `%(asctime)s` puts the time on every line. Why can't a card show it? (It changes every run) | |
| 14 | quiz | Print, log or raise? Three situations | |
| 15 | syntax | A lined-up report with `f"{item:<6}{n:>5}"`: `chai    120`, `dosa      8`, `total   128` | Ragged columns |
| 16 | predict | `string.Template("Dear $name, Rs $amt is due.")` and `.substitute(name="Riya", amt=450)`: `Dear Riya, Rs 450 is due.` | |
| 17 | syntax (chart) | Errors per hour as a bar chart (stage 5's `chart` field) | |
| 18 | boss (arcade, predict) | Five log calls (debug, info, a named logger's warning, error, critical) after `basicConfig(level=logging.WARNING, format="%(levelname)s %(message)s")`: which lines reach the screen, in what order? (The busiest-hour job is the log-detective series' finale, so the boss doesn't repeat it) | |
| 19 | try-it | Summarise a log file of your own | |

## 59. Command-line tools (~26 cards; cobalt, sindoor, mint; `args` and `exit`)

`match` gets four teaching cards here before it's used for subcommands (the judges noticed automate used it untaught). The full `match` topic, with class patterns and enums, is in stage 7.

| # | Card | Idea | Mistake it targets |
|---|---|---|---|
| 1 | syntax (args `photos --dry-run`) | `sys.argv` is `['main.py', 'photos', '--dry-run']` | |
| 2 | predict (args `3 4`) | `sys.argv[1] + sys.argv[2]` prints `34`; with `int()`, `7` | The words are text |
| 3 | bug (args none) | `sys.argv[1]` with nothing typed: `IndexError: list index out of range` | |
| 4 | syntax (exit 1) | `sys.exit("usage: main.py FOLDER")` prints the message in red and stops with exit code 1 | A traceback for a typo |
| 5 | quiz | Exit code 0 means it worked; other programs read it (said in words) | |
| 6 | syntax (args `photos`) | argparse with one positional: `Namespace(folder='photos')` | |
| 7 | predict (args none, exit 2) | Missing it: `usage: main.py [-h] [--tip TIP]` / `               cups` (wrapped at 34, indented 15) / `main.py: error: the following arguments are required: cups` | |
| 8 | predict (args `3 --tip 5`) | `type=int` and `--tip` with a default: `50` | |
| 9 | predict (args `three`, exit 2) | `main.py: error: argument cups: invalid int value: 'three'` | |
| 10 | predict (args `photos --dry-run`) | `action="store_true"`: `photos True`; the dash becomes `args.dry_run` (`args.dry-run` would be `AttributeError: 'Namespace' object has no attribute 'dry'`, a good wrong option) | |
| 11 | predict (args `size`, exit 2) | `choices`: `invalid choice: 'size' (choose from 'name', 'date')` | |
| 12 | syntax (args `chai vada dosa`) | `nargs="+"`: `['chai', 'vada', 'dosa']` | |
| 13 | syntax (args `--help`, stamp 3.13) | Help for free, wrapped to a phone: `-t, --tip TIP` / `tip in rupees` | Writing help by hand |
| 14 | syntax | `parse_args(["pics", "-n", "3"])` gives `Namespace(folder='pics', n=3)`: test a tool without a terminal | |
| 15 | syntax | `match` meets text: `say("quit")` prints `bye`, `say("dance")` prints `?` (`case "quit" \| "bye":`, `case _:`) | A long `elif` chain |
| 16 | predict | No case matches: nothing happens, no error, and `after` prints | |
| 17 | predict | Matching the words: with `case ["add", item]:`, `case ["list"]:`, `case ["del", n]:` and `case _:`, the four commands print `adding chai`, `listing`, `deleting 2`, `unknown: dance`; the card asks which line `del 2` prints | |
| 18 | bug | `case QUIT:` with a bare name catches *anything* and renames it: `bye start`; the fix is `case "quit":`. Keep it the only `case`: with a `case _:` after it, Python refuses to run (`SyntaxError: name capture 'QUIT' makes remaining patterns unreachable`, checked) | Constants in `case` |
| 19 | predict | `case ["take", *items]:` on `take chai vada` gives `took 2` | |
| 20 | syntax (stdin) | Reading piped lines with `sys.stdin.read()`: `3 orders` | |
| 21 | predict (files) | Topic 24's `if __name__ == "__main__":` guard, now in a tool: `shop.py` prints `shop loaded`, and its guard calls `bill(4)`. `import shop` then `print(shop.bill(2))` prints `shop loaded` / `30`, not `60` (checked) | |
| 22 | quiz | cron and Windows Task Scheduler can run your script every morning (said in words; the checker can't wait for 8:30) | |
| 23 | boss (arcade, predict) | A tiny `match` shell fed four commands | |
| 24 | try-it | A `bill.py CUPS --tip N` tool, then run it with `-h` | |

---

## 60. Stage 6 projects (~36 cards, as 5 series; gulabi, neel, mint)

As before, each part's code stands alone (stand-ins replace what later parts add), and the last part is a 12-line try-it. All five finales below were run, fit 12 lines, and keep every line to 34 characters (import lines to 36).

| # | Series | Builds on | Parts, roughly |
|---|---|---|---|
| 1 | **Tidy my Downloads** (`tidydownloads`, folder pictures on every part) | topics 52, 53, 59 | list the folder, sorted → where does each file go? (a predict card: the folder is its suffix, lower-cased, so `Goa.JPG` goes to `jpg/`) → a dry run that prints the plan → bug: moving into a folder that isn't there → skip a name that's taken → `python main.py Downloads --go`, where a dry run stays the default → whole program. The finale (`args` `Downloads --go`) prints `Goa.JPG -> Downloads/jpg`, `bill.pdf -> Downloads/pdf`, `cv.pdf -> Downloads/pdf`, `song.mp3 -> Downloads/mp3`, `done`, and leaves the folder-less `notes` file alone (`glob("*.*")`). Without `--go` it ends `dry run` and nothing moves |
| 2 | **Bill reminder** (`billreminder`) | topics 54, 57 | a `bills.csv` note (item, due) → DictReader, rows as text → `strptime` into dates → days left from a pretend today (14 March 2026) → bug: the earliest by text is `rent 05/04/2026`, which is wrong → sort by days left instead → whole program. The finale prints `power   -4`, `phone    2`, `rent    22` (overdue shows as minus). To fit 12 lines it opens `bills.csv` without `encoding=` or `newline=""`, against topic 54's advice; its body says so, or a writer finds a line to spare |
| 3 | **Log detective** (`logdetective`) | topics 56, 55, 58 | a 5-line `server.log` note → count ERROR lines → a regex with groups splits each line → a Counter of levels (`[('ERROR', 3), ('INFO', 1), ('WARNING', 1)]`) → the busiest error hour → log a warning for a line that doesn't match (terminal) → whole program. The finale prints `[('10', 2)]` and `[('disk full', 2)]` |
| 4 | **Pocket spend tracker** (`pocketspend`, arcade: it's a little terminal app) | topics 59, 52, 15 | `$ python main.py add chai 15` and `sys.argv` → `match sys.argv[1:]:` with `case ["add", item, n]:` → append a line to `spend.txt` with `print(item, n, file=f)` (folder picture; `file=` is new, so this part teaches it) → `total` adds them up → `case _:` ends with `add or total?` and exit code 1 → whole program. Checked as three runs in a row: `add chai 15`, `add vada 20`, then `total` printed `35`; a card with `spend.txt` already holding both lines and `args` `total` prints `35` |
| 5 | **The world's smallest autocomplete** (`autocomplete`, arcade; grafted from the ML draft) | topics 55, 12, 16 | a 4-line `story.txt` note → its words → for each word, the list of words that came after it (`defaultdict(list)`) → always take the most common next word: `the chai is hot the chai is hot` (it loops) → pick at random instead: `random.choice` from the list, which the 12-run check refuses unseeded, so this part teaches `random.seed(2)` in the code itself (the pack has never shown it; the `seed` field only hides it), and the same run comes out every time: `the chai is hot the cup is sweet` (checked). With the seed in the code, the 12-run check passes, so this part can even be a predict card → why phone keyboards and chatbots "make things up": they pick likely words, and nothing checks the facts → whole program |

---

## Facts for stage 6

40, in the same three sets (history, world, stories), 8 per wave. None of these is in the pack yet: `history.json`, `world.json` and `stories.json` were grepped for each one (the pack already has Y2K, the Excel 1900 leap day, Excel's lost COVID rows, the CSV card with RFC 4180, dicts keeping order, and two xkcd cards, so avoid those). Check each against a source before it goes in, and give writers the checked list, as in wave 12.

**Wave 23 (paths, folders)**
- pathlib joined Python in 3.4 (2014), from PEP 428 by Antoine Pitrou. (history)
- Python 3.5 made `os.walk` several times faster by building it on the new `os.scandir` (PEP 471, Ben Hoyt). (history)
- Windows writes folders with `\` because MS-DOS already used `/` for command options when folders arrived in DOS 2.0 (1983). (stories)
- Windows still won't let you name a file `CON`, `PRN`, `AUX` or `NUL`, a leftover from MS-DOS's device names. (stories)
- Toy Story 2 was nearly deleted by one `rm` command in 1998; a copy on a technical director's home computer saved most of it. (stories)
- Hidden "dot files" began as a shortcut in Unix's `ls`: code meant to hide `.` and `..` hid every name starting with a dot (Rob Pike's account). (stories)
- Al Sweigart's *Automate the Boring Stuff with Python* (No Starch Press, 2015), which gives this stage its name, can be read free online under a Creative Commons licence. (world)
- Windows' old 260-character path limit (`MAX_PATH`): Python's Windows installer offers a "Disable path length limit" button. (world)

**Wave 24 (csv, counting)**
- Python's `csv` module arrived in Python 2.3 (2003), from PEP 305. (history)
- `collections` grew one tool at a time: `deque` in Python 2.4, `defaultdict` in 2.5, `namedtuple` in 2.6, `Counter` in 2.7 and 3.1, much of it by Raymond Hettinger. (history)
- `csv.reader` assumes Excel's way of quoting unless told otherwise: its default dialect is literally called `excel`. (history)
- Python's documentation says "deque" is pronounced "deck". (stories)
- England's Exchequer kept accounts on notched wooden tally sticks until 1826; burning the old sticks in 1834 set fire to the Houses of Parliament. (stories)
- In 1986 Donald Knuth wrote a long, careful program to find a text's most common words; Doug McIlroy answered with a six-command Unix pipeline that did the same. (stories)
- Google's MapReduce paper (Dean and Ghemawat, 2004) used counting words as its first example of a job spread over thousands of computers. (world)
- Zipf's law: a language's most common word appears about twice as often as the second. In the Brown Corpus of American English, "the" is about 7% of all words. (world)

**Wave 25 (regex, dates)**
- Stephen Kleene described "regular events", the maths behind regular expressions, in a 1951 RAND memo (published 1956). (history)
- Ken Thompson built regexes into the QED editor (1968) and then `ed`. `grep` is named after ed's command `g/re/p`: globally search for a regular expression and print. (history)
- Samoa skipped Friday 30 December 2011, jumping across the International Date Line to share a working week with Australia and New Zealand. (world) *(Replaces a 1752 calendar fact: topic 57's card 19 already tells that story as a true/false card.)*
- Bombay Time ran alongside Indian Standard Time until 1955, and Calcutta Time until 1948. (history)
- Jamie Zawinski, 1997: "Some people, when confronted with a problem, think 'I know, I'll use regular expressions.' Now they have two problems." (stories)
- On 2 July 2019 one regular expression in a firewall rule used up Cloudflare's CPUs worldwide, and sites went down for about 27 minutes. (stories)
- A regex trimming spaces took Stack Overflow down for 34 minutes on 20 July 2016. (stories)
- India runs on one time zone, UTC+5:30, and Nepal on UTC+5:45. Assam's tea gardens long kept "chaibagan time", an hour ahead. (world)

**Wave 26 (logging, command lines)**
- Python's `logging` (PEP 282, Vinay Sajip and Trent Mick) arrived in Python 2.3, modelled on Java's log4j. (history)
- argparse (PEP 389, Steven Bethard) joined Python 2.7 and 3.2, after `getopt` and `optparse`. (history)
- Python turned down a switch statement (PEP 3103, rejected in 2006), then added `match` in 3.10 (PEPs 634–636, 2021). (history)
- "Log" comes from ships: sailors timed a wooden log on a knotted rope to measure speed, which is where "knots" and the ship's logbook come from. (stories)
- Log4Shell (December 2021): a bug in a logging library, log4j, let attackers take over servers around the world. (stories)
- Doug McIlroy pushed pipes (`|`) into Unix in 1973, joining small programs that each do one thing. (stories)
- cron, the Unix clock that runs jobs on a schedule, was already in Version 7 Unix (1979). (stories) *(Check the date: some sources put cron's first version at 1975; say "already in", never "first appeared in".)*
- Python hides small tools behind `-m`: `python -m http.server` shares a folder as a website, and `python -m calendar` prints a calendar. (world)

**Wave 27 (projects)**
- Python's `datetime` module arrived in Python 2.3 (2003). (history)
- The time-zone database was started by Arthur David Olson around 1986 and is still kept by volunteers. Python reads it through `zoneinfo` (3.9, PEP 615, Paul Ganssle). (history)
- Claude Shannon's 1948 paper on information made English-looking nonsense by choosing each word from the ones that follow the last, the autocomplete series' idea. (history)
- Andrey Markov counted vowels and consonants in Pushkin's *Eugene Onegin* in 1913, the start of "Markov chains". (history)
- Microsoft's Zune music players froze on 31 December 2008, day 366 of a leap year. (stories)
- Microsoft Azure went down on 29 February 2012: code worked out "one year later" as 29 February 2013, which doesn't exist (topic 57's `replace(year=…)` trap). (stories)
- North American railways switched to standard time zones on 18 November 1883, and the 1884 International Meridian Conference chose Greenwich as zero. (world)
- In 2022 the world's measurement body (the CGPM) voted to stop adding leap seconds by 2035. (world)

Spares, if one fails a check: Unix time counts from 1 January 1970 and a 32-bit count runs out in 2038; ISO 8601 (1988) dates sort as text; the `#!` shebang line from Bell Labs around 1980; xkcd #1205, "Is It Worth the Time?"; Fredrik Lundh wrote Python 2.0's regex engine.

## Stage cover

Another Codex illustration in the same style. Prompt idea for `art/BRIEF.md`: the snake sorting a messy pile of files into labelled folders (pdf, jpg, mp3), a tear-off calendar page and a little terminal window pinned beside it. Stages 3–5's covers are still waiting too.

## Questions for Aayush

1. **Size.** Eight topics plus five project series: about 234 path cards and 40 facts, taking the pack to about 1,919. Or a lighter stage of about 170 (folding csv into the projects and counting into the regex topic)? *Recommended: the full stage.* It's all standard library, so it's cheap to check, and these are the tools a reader's first real script will need.
2. **Folder pictures.** The app would draw the folder before and after the code runs (`files` with folders, plus a checker-made `folderAfter`), with new files marked + and moved ones struck through. Is that the stage's signature card, like memory pictures and charts? Without it, folder cards print sorted lists of names. *Recommended: yes.*
3. **The error stream.** Logging, argparse and `sys.exit` messages go to the error stream. In a real terminal they look like any other line. Should cards show them in their true order but tinted red, so the reader learns they're different, or exactly as a terminal shows them? *Recommended: red tint, in true order* (the checker records both streams in order, so either works). Also: cards would show `$ python main.py 3 --tip 5`. Windows users often type `py`, so I'd say so once in a body.
4. **What comes next.** After this, stage 7 would be "Python like the pros" (closures, decorators, `@property`, `match` in depth, itertools: reading real code), stage 8 "Python talks to the world" (web APIs with recorded replies, a Flask app), and stage 9 machine learning (outlined in PLAN.md). ML could move ahead of the web stage if you want an AI hook sooner for the launch, but it needs the most engine work. *Recommended: 7, 8, 9 in that order;* the autocomplete series gives stage 6 a taste of AI meanwhile.
