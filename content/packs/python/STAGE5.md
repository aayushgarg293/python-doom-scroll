# Python pack: stage 5, Python's famous libraries

This is the map for topics 43–51.

The reader now knows Python itself, inside and out. Stage 5 is why most people learn it in the first place: **NumPy** for numbers in bulk, **pandas** for tables of data, **Matplotlib** for charts, and **JSON**, the shape data arrives in from websites and apps. These three libraries are on nearly every data, science and AI job listing, and they're what a beginner's first "real" project usually needs.

Everything stays checkable: every array, table and chart a card shows comes from actually running the code. The writers work from this file, so make changes here first.

**Status:** approved by Aayush as planned: the full nine topics, charts drawn by the app, no `requests` or `pygame` code (described in words only). Wave 18 (library pins and checks, cards checked four at a time, topics 43–44, 8 facts), wave 19 (topics 45–46, pandas, 8 facts), wave 20 (topics 47–48, asking a table questions and JSON, 8 facts) wave 21 (the `chart` field, topics 49–50, 8 facts) and wave 22 (topic 51, the four project series, 8 facts) bring the pack to 1,644 cards. Stage 5 is complete; its cover waits on a Codex image.

## What stays the same

- **Cards:** one idea per card, in plain words. Explain any jargon the first time it appears.
- **Mix:** about 2/3 active cards and 1/3 teaching cards. Each topic gets one arcade boss card, and a try-it card comes last.
- **Levels:** level 2 cards, with harder cards and bosses at level 3.
- **Limits:** a fact every 5 cards. Code runs to 7 lines of 34 characters, or 12 lines on a try-it card. Files (`files`) stay at 6 lines, which suits a small CSV.
- **Names:** everyday Indian-flavoured data: a chai stall's sales, Virat's runs, train seats, monsoon rainfall, exam marks.
- **Never wrong.** Speed is never shown by timing. "NumPy is faster" is said in words and shown in bytes (`nbytes`), never with a stopwatch.

## Earlier topics this builds on

- Topic 15 (files) and the `files` field: a CSV or JSON file is just another little note above the code.
- Topic 16 (modules) and topic 24 (packages & virtual environments): `pip install numpy pandas matplotlib`, and why `import pandas` can fail. Don't teach installing again; link back in a body.
- Topic 8 (lists), topic 12 (dicts), topic 18 (comprehensions): arrays and tables are explained against them ("a list would do this; an array does that").
- Stage 4's copies and views (topics 34–36): a NumPy slice shares its numbers with the original, the opposite of a list slice. That's a perfect callback.

Nothing in the path uses `json` or `csv` yet, so both are new.

## What's new

### Libraries in the checker (wave 18)

- `requirements-dev.txt` pins NumPy 2.5.5, pandas 3.1.2 and Matplotlib 3.11.2 (the latest today, all checked to install here). CI installs them like ruff and pytest.
- The checker refuses to run library cards if the installed versions differ from the pins, the way it refuses a stamped card on the wrong Python. Moving to a new pandas means rechecking those cards together.
- Most library output doesn't change between versions, so cards carry no stamp. The few that show something version-bound (a text column's `dtype` is `str` in pandas 3 but `object` in pandas 2; `np.float64(…)` inside a list is new in NumPy 2) carry a stamp. The `version` field learns to name a library: `"version": "pandas 3.1"`.
- **Speed:** the checker takes 58 seconds for 1,367 cards today. pandas and Matplotlib add about half a second to every run, so the checker will run four cards at once (each card already runs in its own Python process, so this is simple). That should keep the whole check near a minute.
- **Width:** a printed table can be wider than code. The checker warns when an output line passes 34 characters, the same as code, so tables stay to about three short columns.

### Charts: the `chart` field (wave 21)

The stage's signature card, like memory pictures in stage 4. The card shows the chart the code draws.

- The checker runs the code with Matplotlib's off-screen backend, so `plt.show()` opens nothing. Then it reads back what Matplotlib built: each line, bar set, scatter or histogram, with its numbers, labels, title, axis names and legend. The card stores that, and the checker requires an exact match. Like the memory field, a writer puts in `"chart": {}` and the checker's error prints the real one. Pandas charts (`df.plot(...)`) are read the same way, since pandas draws with Matplotlib.
  ```json
  "chart": {"title": "Cups sold", "x": "day", "y": "cups",
            "marks": [{"kind": "bar", "x": ["Mon", "Tue", "Wed"], "y": [20, 35, 15]}]}
  ```
- Kinds: `line`, `bar`, `scatter` and `hist`. Limits: one chart, up to 3 marks, 12 points each, labels of 8 characters or fewer. The y-range is stored only when the code sets it (`plt.ylim(...)`), for the "misleading axis" cards.
- **The app draws the chart itself** (react-native-svg, already in the app) in the card's poster style: hard-shadow bars in the topic colours, a hand-drawn line that draws itself in like the doodles, and Kalam labels. Question 2 asks if that's the right call, rather than showing Matplotlib's own picture.
- Where it shows: under the code on syntax, quiz and true/false cards; after the answer on predict cards ("which day's bar is tallest?"); on bug cards, the broken chart is the symptom (the fix's line is enough to see the change, so the fix's chart isn't stored).
- **Built (wave 21):** `scripts/chartcheck.py` reads the chart back (pandas' text labels too, rounding past a pandas slip that drops a label from a two-point line chart, so give pandas line charts 3+ rows); `src/components/ChartBlock.tsx` draws it: cream graph panel with a hard shadow at home, neon in arcade, paper in zine; lines draw themselves in.

### Data in files

No new field: the `files` field already holds a 6-line `sales.csv` or `menu.json`. A CSV card shows the file as a note, then the table pandas makes from it.

## Traps for writers (checked on NumPy 2.5.5, pandas 3.1.2, Matplotlib 3.11.2)

- **Arrays print without commas:** `[40 30 60]`, and 2-D arrays line up their columns (`[[ 0  1  2]`). Options must copy that exactly.
- **NumPy numbers aren't Python numbers.** `print(prices.mean())` shows `21.666666666666668`, but `print([prices.mean()])` shows `[np.float64(21.666666666666668)]`. Round or `.tolist()` before putting results in a list. `round(np.float64(2.5))` is `2` and `np.round(2.5)` is `2.0`: both round halves to even, like Python.
- **Fixed-size numbers wrap silently.** `np.array([2**62]) * 4` is `[0]`, with no error; `np.int8(100) + np.int8(100)` is `-56`. `np.array([200], dtype=np.int8)` raises OverflowError (new in NumPy 2). Python's own ints never do this. Great boss material.
- **An array slice is a view.** `front = seats[:2]; front[0] = 99` changes `seats` to `[99  2  3  4]`; a list slice is a copy and leaves the list alone. `.copy()` fixes it.
- **`and`/`or` on arrays** raise ValueError ("The truth value of an array with more than one element is ambiguous"). Masks need `&`, `|` and brackets: `(runs >= 50) & (runs < 100)`.
- **An empty CSV cell turns a whole int column into floats.** One blank `qty` gives `3.0`, `NaN`, `1.0`. Then `.sum()` skips it (4.0), and `.mean()` divides by 2, not 3 (2.0). A real-world trap worth a card.
- **pandas 3 is copy-on-write.** `df["price"][0] = 5` changes nothing (pandas warns on the error stream, which cards don't show); `df.loc[0, "price"] = 5` works. A filtered table is its own table: changing it never changes the original. Teach `.loc`, and never teach the chained form as working.
- **Text columns:** pandas 3 says `dtype: str`; pandas 2 said `object`. Don't print a text column's dtype without a `"pandas 3.1"` stamp.
- **groupby sorts by the key** (chai, dosa, vada), not by first appearance. `.describe()` prints eight rows of six-decimal floats: describe one column at most.
- **Printed Series end with a footer:** `Name: qty, dtype: int64`. A predict card's options must include it, or ask with `.tolist()`.
- **Random numbers:** use `rng = np.random.default_rng(7)` with the seed in the code. Unseeded NumPy random fails the 12-run check, as `random` does.
- **No network, no windows.** Cards can't fetch from the web (`requests`) or open a game window (`pygame`), so neither appears in runnable code (see question 3).
- **Trace cards over arrays** would show `np.int64(20)` in their cells. Trace plain lists, or leave arrays out of `watch`.

## The waves

| Wave | Topics | Cards (approx.) | Engine work |
|---|---|---|---|
| 18 | 43 NumPy arrays, 44 Shapes, masks & views | 48 | libraries pinned in CI, version check, cards checked four at a time, wide-output warning |
| 19 | 45 pandas tables, 46 Reading & cleaning data | 48 | none |
| 20 | 47 Asking a table questions, 48 JSON | 46 | none |
| 21 | 49 First charts, 50 Charts from data | 46 | `chart` field: checker reads the chart back, app draws it |
| 22 | 51 Stage 5 projects, plus facts | 28 | none |

That's about 216 path cards plus about 40 facts, taking the pack from 1,367 to about **1,620 cards**, and a stage cover (Codex, same style).

---

## 43. NumPy arrays (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `import numpy as np`: NumPy is an add-on (topic 24), and `np` is the nickname everyone uses | |
| 2 | `np.array([20, 15, 30])`: like a list, but every item is the same kind of number, packed tight | |
| 3 | Maths on the whole array at once: `prices * 2` is `[40 30 60]` | Expecting a list: `[20, 15, 30] * 2` repeats it |
| 4 | Arrays print without commas; `.tolist()` turns one back into a list | Picking the option with commas |
| 5 | One type for all: `dtype`; one float makes every item a float; `"2"` makes them all text | Mixing types and expecting maths to work |
| 6 | `.sum()`, `.mean()`, `.max()`, and `.argmax()` (where the biggest one is) | Writing a loop to total an array |
| 7 | Two arrays together: `price * qty` multiplies item by item | |
| 8 | NumPy's own numbers: `np.float64(…)` shows inside a list | Surprise at `np.float64` in output |
| 9 | Fixed-size numbers wrap without warning: `[2**62] * 4` is `[0]` (Python's own ints never do) | "Numbers in Python never overflow" |
| 10 | `np.arange`, `np.zeros`, `np.linspace` (light) | |
| 11 | Why it's fast, in words and bytes: 1,000 numbers take `nbytes` 8,000, packed side by side, and the loop runs in C | Timing claims |

## 44. Shapes, masks & views (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A 2-D array is a grid: seats in rows; `.shape` is `(2, 3)`; `grid[1, 2]` is one seat | `grid[1][2]` works but isn't the NumPy way |
| 2 | `reshape`: twelve numbers into a 3 × 4 grid | |
| 3 | A column: `grid[:, 0]` | |
| 4 | Comparing gives True/False for each item: `runs >= 50` | |
| 5 | Masks: `runs[runs >= 50]` keeps the fifties; `(runs >= 50).sum()` counts them | Writing a loop with an `if` |
| 6 | Two conditions need `&`, `|` and brackets; `and` is a ValueError | Using `and` |
| 7 | `np.where(marks >= 40, "pass", "fail")` | |
| 8 | A slice is a view: changing it changes the original (unlike a list slice, topic 36) | "Slicing copies" |
| 9 | `axis`: `marks.sum(axis=0)` totals each subject, `axis=1` each student | Mixing up the axes |
| 10 | Broadcasting, light: a row plus a column makes a grid | |
| 11 | Random numbers with a seed: `np.random.default_rng(7)` | Unrepeatable results |

## 45. pandas: tables (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `import pandas as pd`: a DataFrame is a table with named columns and numbered rows (the index) | |
| 2 | Making one from a dict of lists, and how it prints | Thinking the index is a column of data |
| 3 | A column is a Series: `df["price"]` prints with a `Name:` and `dtype:` footer | Not expecting the footer |
| 4 | Several columns: `df[["item", "price"]]`, double brackets | Single brackets with two names (KeyError) |
| 5 | `len(df)`, `.shape`, `.columns`, `.head(2)` | |
| 6 | Column maths: `df["total"] = df["price"] * df["qty"]` adds a column | Writing a loop over rows |
| 7 | `.sum()`, `.mean()`, `.max()` and `.idxmax()` on a column | |
| 8 | `.loc` picks by label, `.iloc` by position; after filtering, the labels keep their old numbers | Expecting the index to renumber |
| 9 | `.sort_values("price", ascending=False)` | Expecting sorting to change `df` itself |
| 10 | `.describe()` on one column: count, mean, min, max at a glance | |

## 46. Reading & cleaning data (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A CSV is a plain text file of rows, commas between values (shown as a note) | |
| 2 | `pd.read_csv("sales.csv")` turns it into a table | |
| 3 | An empty cell is `NaN`, and makes the whole int column floats | Surprise at `3.0` |
| 4 | `.isna().sum()` finds the gaps; `.dropna()` and `.fillna(0)` deal with them | |
| 5 | `.sum()` skips gaps, `.mean()` divides by the values that are there | Expecting the mean over every row |
| 6 | Numbers read as text when a cell says `20 rs`: `pd.to_numeric`, `.astype(int)` | Adding text columns |
| 7 | `.str.strip()` and `.str.lower()` clean messy text (" Chai", "chai") | Counting "Chai" and "chai" apart |
| 8 | `.value_counts()` and `.drop_duplicates()` | |
| 9 | Renaming and dropping columns | |
| 10 | Writing back: `df.to_csv("clean.csv", index=False)`; without `index=False` an extra column appears | The mystery first column |

## 47. Asking a table questions (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Filtering rows: `df[df["price"] > 18]` (a mask again) | |
| 2 | Two conditions: `&`, `|` and brackets | `and` (ValueError) or missing brackets |
| 3 | `.isin(["chai", "vada"])` | Chaining `==` with `or` |
| 4 | `groupby`: `df.groupby("item")["qty"].sum()`, sorted by item | Expecting first-seen order |
| 5 | Several answers at once: `.agg(["sum", "mean"])` | |
| 6 | Changing a value: `df.loc[0, "price"] = 5`; `df["price"][0] = 5` changes nothing | The chained form |
| 7 | A filtered table is a separate table: changing it leaves the original alone | |
| 8 | `.reset_index()` turns a groupby answer back into a table | |
| 9 | `.apply` with a small function, and why column maths is better when it works | Reaching for loops |
| 10 | Joining two tables: menu prices plus orders with `merge` (light) | |

## 48. JSON: data from apps and the web (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | JSON is text that looks like dicts and lists: how apps and websites send data | |
| 2 | `json.loads` turns text into a dict; `json.dumps` turns a dict into text | Treating JSON text as a dict |
| 3 | JSON writes `true`, `false`, `null`; Python reads them as `True`, `False`, `None` | |
| 4 | `json.load(f)` reads a file (a `menu.json` note) | `loads` vs `load` |
| 5 | Nested data: `data["orders"][0]["item"]` | Losing track of the levels |
| 6 | `.get()` when a key might be missing | KeyError on optional fields |
| 7 | Writing JSON: `json.dump(..., indent=2)`, then read the file back | |
| 8 | Keys always come back as text: `{1: "a"}` returns as `{'1': 'a'}`; tuples come back as lists | Expecting a perfect round trip |
| 9 | A list of dicts becomes a table: `pd.DataFrame(orders)` | |
| 10 | Where JSON comes from: an API, a web address that answers with JSON (`requests`, in words only) | |

## 49. First charts (~24 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `import matplotlib.pyplot as plt`; `plt.plot(days, cups)` draws a line; `plt.show()` opens the window | |
| 2 | Bar charts: `plt.bar` | |
| 3 | Scatter charts: `plt.scatter`, for two numbers per thing (height and runs) | |
| 4 | Title and axis labels: an unlabelled chart is a puzzle | Leaving labels off |
| 5 | Two lines, `label=` and `plt.legend()` | A legend with no labels |
| 6 | Histograms: `plt.hist` and `bins` | Using a bar chart for raw values |
| 7 | Which chart answers which question: a line for change over time, bars to compare, a scatter for "do these go together?" | A line chart for categories |
| 8 | x and y must be the same length (ValueError) | |
| 9 | `fig, ax = plt.subplots()`: the same chart, the way bigger programs write it | |
| 10 | `plt.savefig("sales.png")` saves the picture to a file | |

## 50. Charts from data (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `df.plot(x="day", y="cups")`: pandas draws with Matplotlib | |
| 2 | `kind="bar"`, and a groupby answer as a bar chart | |
| 3 | Sort before plotting, so bars read biggest to smallest | Random bar order |
| 4 | Honest charts: a bar axis that doesn't start at 0 makes a small difference look huge (`plt.ylim`) | Trusting the bars' heights |
| 5 | A histogram of a column: `df["runs"].plot(kind="hist")` | |
| 6 | Column names become the legend | |
| 7 | A chart to answer one question; title it with the answer | Charts that show everything |

## 51. Stage 5 projects (~28 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | The chai stall's sales report | a messy `sales.csv`, cleaned, totalled by item with groupby, ending in a bar chart (topics 45–47, 50) |
| 2 | Virat's season in numbers | an array of scores: average, best, fifties with a mask, strike rate from two arrays, a line chart of runs by match (topics 43–44, 49) |
| 3 | Monsoon diary | rainfall by month from a JSON file, into a table, the wettest month, rain against the normal as two lines (topics 48, 46, 49) |
| 4 | The class marks sheet | a 2-D array of students × subjects: averages by axis, pass/fail with `np.where`, a bar chart of subject averages (topics 44, 49) |

---

## Facts for stage 5

About 40, in the same three sets (history, world, stories). Use well-documented ones only. Check each against a source before it goes in, and give writers the checked list (as in wave 12) rather than asking them to recall. Ideas that fit this stage:

- NumPy grew out of Numeric (1995, Jim Hugunin) and Numarray; Travis Oliphant merged them into NumPy, whose 1.0 came out in 2006.
- Python's `@` operator for multiplying matrices (Python 3.5, PEP 465) was added for NumPy's users. Extended slicing and `...` were added for Numeric's users years earlier.
- Wes McKinney started pandas in 2008 at AQR Capital, a finance firm, and it was open-sourced in 2009. The name comes from "panel data".
- John D. Hunter, a neuroscientist, wrote Matplotlib in 2003 to plot brain-signal data, modelled on MATLAB's plotting. A NumFOCUS fellowship is named after him.
- The first picture of a black hole (Event Horizon Telescope, 2019) and the first detection of gravitational waves (LIGO, announced 2016) were made with NumPy, SciPy and Matplotlib, as the NumPy paper in *Nature* (2020) describes.
- Jupyter grew out of IPython (Fernando Pérez, 2001); the name (2014) nods to Julia, Python and R.
- JSON: Douglas Crockford specified it in the early 2000s (json.org); Python's `json` module arrived in Python 2.6 (2008), based on Bob Ippolito's simplejson.
- William Playfair invented the line chart and the bar chart (1786) and the pie chart (1801).
- Florence Nightingale's "rose" diagram (1858) showed that most soldiers in the Crimean War died of disease, not wounds.
- John Snow's map of cholera deaths around a water pump in London (1854).
- Charles Minard's chart of Napoleon's march on Moscow (1869), often called one of the best charts ever drawn.
- Hans Rosling's moving bubble charts (Gapminder, TED talk 2006).
- India's open data platform, data.gov.in (2012).

## Questions for Aayush (answered: yes to all four)

1. **Size.** Nine topics and about 216 cards, like stages 2–4? Or a lighter stage 5 (NumPy, pandas, charts and the projects, about 150 cards) to move on sooner?
2. **How charts look.** I'd have the app draw each chart itself from the numbers Matplotlib really built: sharp on any phone, in the card's colours, and drawing itself in like the doodles. The other way is a real Matplotlib picture made by the checker, which looks exactly like the reader's own screen but plain and grey beside the posters. App-drawn?
3. **`requests` and `pygame`.** The plan listed them, but the checker can't use the internet or open a game window, so their code can't be run and verified. I'd leave both out and teach JSON (the data `requests` fetches) instead, with `requests` described in words. Or would you rather have a few unchecked "look, don't run" cards for them?
4. **Stage cover.** Another Codex illustration in the same style? I'll add a prompt to `art/BRIEF.md`: the snake drawing a bar chart on graph paper, with a table of numbers pinned beside it. (Stage 3's and stage 4's covers are still waiting too.)
