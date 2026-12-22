# SQL pack: stage 3, thinking like an analyst

The map for topics 22–30. The reader has finished stage 2: they can combine
results, join several tables, write a query step by step with WITH, rank and
total with window functions, design tables and keep changes safe with
transactions. Stage 3 teaches what an analyst or backend developer reaches for
next: **reports** that turn rows into columns, **dates**, **moving windows**
and **streaks**, **trees** walked with recursive queries, changing data **in
bulk**, SQL's **sharp corners**, and a look **inside** the database at how a
query really runs. It ends with mini projects. The writers work from this
file, so change it here first.

**Status:** approved (open questions answered with the defaults below). Stage 3 is written: waves 10–14, topics 22–30 (216 cards, the projects as four series of 8 parts) and 40 facts, 876 cards in the pack. Only the cover card waits, on its picture.

## What stays the same

- One idea per card, plain words, jargon explained the first time.
- About 2/3 active cards (predict, quiz, true/false, spot the bug, put in
  order), 1/3 teaching cards. One arcade boss per topic, a try-it card last
  (self-contained: it makes its own little table).
- Facts every 5 cards; code up to 7 lines of 34 characters (try-it cards
  and series finales up to 12).
- Standard SQL only, checked in SQLite and cross-checked in DuckDB; real
  differences between PostgreSQL, MySQL and SQLite get a `quirk`.
- **Review built in.** Stage 3 cards lean on stage 2 on purpose: windows
  inside the streak queries, WITH in every recursive query, CASE in the
  pivots, transactions around the bulk changes.

## What's new

- **Levels.** Stage 3 cards are level 3; the harder ones, and each boss,
  level 4.
- **Three small tables**, each built for one job, as `exams` was in stage 2.
  Adding them changes no earlier card (none names them). 8 rows at most, so a
  card can show the whole table.

  **practice** (wave 10; minutes coded at the summer coding camp, by camp day.
  `day` is a plain number, day 1 to day 6, so streaks can be found with
  arithmetic that works in every database)

  | id | student_id | day | minutes |
  |---|---|---|---|
  | 1 | 1 | 1 | 30 |
  | 2 | 1 | 2 | 45 |
  | 3 | 1 | 3 | 20 |
  | 4 | 3 | 2 | 60 |
  | 5 | 3 | 3 | 25 |
  | 6 | 6 | 4 | 35 |
  | 7 | 1 | 5 | 40 |
  | 8 | 1 | 6 | 50 |

  Built-in shapes: Riya practised on days 1, 2, 3, then 5 and 6, so she has
  two streaks (3 days, then 2) with a gap; Meera has one 2-day streak, Dev a
  single day. Minutes are all different, so ORDER BY has no ties. Arjun,
  Kabir and Zoya never came, so LEFT JOIN has someone to find.

  **topups** (wave 10; money added to canteen wallets, with real dates)

  | id | student_id | day | amount |
  |---|---|---|---|
  | 1 | 1 | 2026-07-03 | 100 |
  | 2 | 3 | 2026-07-03 | 200 |
  | 3 | 6 | 2026-07-15 | 50 |
  | 4 | 1 | 2026-07-28 | 150 |
  | 5 | 6 | 2026-08-02 | 120 |
  | 6 | 3 | 2026-08-02 | 80 |
  | 7 | 2 | 2026-08-19 | 60 |
  | 8 | 1 | 2026-09-01 | 70 |

  Built-in shapes: three months (July 500, August 260, September 70), two
  days with two top-ups each (so "sort by day" has ties to break), amounts all
  different, totals per student all different (Riya 320, Meera 280, Dev 170,
  Arjun 60). Kabir and Zoya have none, since stage 1 cards delete them. `day` is stored as text in `YYYY-MM-DD` form, which sorts,
  compares and cuts (`SUBSTRING(day, 1, 7)` is the month) the same way
  everywhere. Real tables use a DATE column, and then every database has its
  own date functions: that gets quirk cards, not runnable ones.

  **staff** (wave 12; who reports to whom at the college: a tree)

  | id | name | role | boss_id |
  |---|---|---|---|
  | 1 | Mrs Iyer | Principal | NULL |
  | 2 | Mr Khan | Head of Science | 1 |
  | 3 | Ms Rao | Head of Arts | 1 |
  | 4 | Mr Bose | Physics teacher | 2 |
  | 5 | Ms Pillai | Chemistry teacher | 2 |
  | 6 | Mr Das | Lab assistant | 4 |
  | 7 | Ms Gill | History teacher | 3 |

  Built-in shapes: four levels deep (Mr Das, Mr Bose, Mr Khan, Mrs Iyer), one
  person with no boss, branches of different sizes (Science has 3 people under
  it, Arts 1). `boss_id` points back into the same table, which also reviews
  the self join from topic 14.

- **A stage cover** (wave 10, if Aayush wants one): a `cover` card opening
  topic 22, with a Codex prompt added to `art/BRIEF.md`.
- **Checker work**, each in the wave that first needs it:
  - The three tables in `data/*.sql` and `data/tables.json` (waves 10 and 12).
  - Dates (wave 10): `CURRENT_DATE`, `NOW()` and friends are refused
    everywhere, since their answer changes every day. Date functions
    (`EXTRACT`, `DATE(...)`, `STRFTIME`, `DATE_ADD`, `INTERVAL`) only on a
    quirk card, since each database has its own (SQLite has no EXTRACT).
  - `FILTER (WHERE ...)` (wave 10): PostgreSQL, SQLite and DuckDB have it,
    MySQL doesn't. Allowed only with a quirk; `SUM(CASE WHEN ...)` is the way
    that works everywhere.
  - Division by zero (wave 10): SQLite and MySQL give NULL, DuckDB infinity,
    PostgreSQL an error. The cross-check already catches the difference; the
    checker's message will point at `NULLIF(total, 0)`, which gives NULL
    everywhere.
  - A guard for runaway recursion (wave 12): a recursive query with no stop
    fails the card with a clear message instead of hanging the checker.
  - Upserts (wave 12): `ON CONFLICT ... DO UPDATE` works in PostgreSQL,
    SQLite and DuckDB; MySQL writes `ON DUPLICATE KEY UPDATE`. Allowed only
    with a quirk. `UPDATE ... FROM` likewise (MySQL joins instead); an UPDATE
    with a subquery works everywhere.
    MySQL also refuses an UPDATE or DELETE whose subquery reads the table
    being changed, and `RETURNING` and `MERGE`; the checker flags all three.
  - Text paths in a recursive query (wave 12): `CONCAT(path, ' > ', name)`
    inside `WITH RECURSIVE` runs in SQLite and DuckDB, but PostgreSQL wants the
    start part's type cast and MySQL cuts the text to the start part's length.
    Only on a quirk card; depth numbers work everywhere.
  - `IS DISTINCT FROM` (wave 13): MySQL writes `<=>`. Allowed only with a
    quirk.
  - Text too long for its column (wave 13): SQLite and DuckDB keep
    `'Mumbai'` whole in a `VARCHAR(3)`, PostgreSQL refuses it and MySQL
    refuses or cuts it. The cross-check can't see that, so the checker looks
    at the tables after the run and asks for a quirk.

## The waves

| Wave | Topics | Cards (approx.) | Checker / app work |
|---|---|---|---|
| 10 | 22 Reports that pivot, 23 Dates | 42 | `practice` and `topups`, the cover card, date and FILTER rules, NULLIF hint |
| 11 | 24 Moving windows, 25 Streaks | 42 | none expected |
| 12 | 26 Trees and recursive queries, 27 Changing data in bulk | 44 | `staff`, recursion guard, upsert and UPDATE ... FROM rules |
| 13 | 28 SQL's sharp corners, 29 How a query runs | 46 | `IS DISTINCT FROM` rule |
| 14 | 30 Stage 3 projects (series) | 30 | none expected |

That's about 205 path cards plus about 40 facts, so the pack grows from 620
to about **865 cards**. After each wave: a new build, a few days of use, then
adjust the next wave.

---

## 22. Reports that pivot (~20 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Rows into columns: one row per student, a Maths column and a Science column, with `MAX(CASE WHEN subject = 'Maths' THEN score END)` | |
| 2 | `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`: count only some rows, several counts in one query (snacks and drinks ordered, side by side) | A WHERE that throws away the rows the other column needs |
| 3 | `COUNT(CASE WHEN ...)`: no ELSE, so the rest are NULL and aren't counted | `ELSE 0` inside COUNT, which counts everything |
| 4 | `FILTER (WHERE ...)`: a shorter way, missing in MySQL (quirk) | |
| 5 | Share of the whole: `100.0 * amount / SUM(amount) OVER ()` (review of OVER ()) | Whole-number division giving 0 |
| 6 | **Divide by zero**: `NULLIF(total, 0)` turns a 0 into NULL, so the answer is NULL instead of an error (level 4) | Dividing by a count that can be 0 |
| 7 | A total row at the bottom: the report, then UNION ALL a grand total (review of topic 13) | |
| 8 | Why databases don't guess the columns: a pivot names each one by hand (Excel's pivot tables do it for you; a fact) | |

Try it: a small attendance table pivoted into present and absent counts.
Boss: a pivot with a share-of-total column and NULLIF.

## 23. Dates (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Dates written `YYYY-MM-DD` sort like numbers: ORDER BY day (review of topic 18) | |
| 2 | Between two dates: `day >= '2026-07-01' AND day < '2026-08-01'` | `BETWEEN ... '2026-07-31'` missing times on a real DATETIME (quiz with a quirk) |
| 3 | The month is the first 7 characters: `SUBSTRING(day, 1, 7) AS month` | Cutting 6 characters, `'2026-0'` |
| 4 | Totals per month: GROUP BY the month (July 500, August 260, September 70) | |
| 5 | First and last: `MIN(day)`, `MAX(day)` per student | |
| 6 | Ties on a date: two top-ups on 3 July; sort by `day, id` to make the order sure | ORDER BY day alone with LIMIT |
| 7 | A month with no rows doesn't appear: join to a small list of months to show 0 (level 4) | Expecting an empty month to show up |
| 8 | Real DATE columns and date functions differ in every database: EXTRACT, DATE_ADD, `date(day, '+1 day')` (quiz and syntax cards with a quirk) | |
| 9 | `CURRENT_DATE` changes every day, so no card can say what it returns (true/false) | |
| 10 | Time zones in plain words: the same moment is a different date in Delhi and London (fact or quiz) | |

Try it: a small diary of expenses, totalled per month. Boss: per month, how
many top-ups and the biggest, in date order.

## 24. Moving windows (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A **frame**: which rows a window looks at. `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` | |
| 2 | Moving average: the last 3 innings' runs, innings by innings | Thinking AVG OVER (ORDER BY ...) averages everything |
| 3 | The first rows have fewer neighbours: the average of 1, then of 2 | |
| 4 | `FIRST_VALUE`: the first innings beside every innings | |
| 5 | **`LAST_VALUE` surprise**: by default the frame stops at the current row, so it gives the row itself; `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` fixes it (level 4) | The classic LAST_VALUE bug |
| 6 | `NTILE(2)`: split into top half and bottom half | Expecting equal groups from an odd count |
| 7 | Running total vs moving total, side by side | |
| 8 | Frames inside a partition: a moving average per team (review of PARTITION BY) | |

Try it: a week of steps, with a 3-day moving average. Boss: LAST_VALUE with
and without the full frame.

## 25. Streaks (~20 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | What a streak is: days in a row with no gap (Riya: days 1, 2, 3, then 5, 6) | |
| 2 | Spot the gap with LAG: `day - LAG(day) OVER (...)` is 1 inside a streak | Forgetting PARTITION BY student, so streaks run across students |
| 3 | Mark where a streak starts: CASE WHEN the gap isn't 1 (or there's no day before) | |
| 4 | **The trick**: `day - ROW_NUMBER() OVER (...)` is the same for every day of one streak (level 4) | |
| 5 | Group by that number: each streak's first day, last day and length | |
| 6 | Longest streak per student, in a WITH | |
| 7 | Minutes per streak with SUM (review) | |
| 8 | Is the streak still alive? Compare the last day with today's camp day (a stand-in number, never CURRENT_DATE) | |

Try it: a reading log with a gap, and its streaks. Boss: the ROW_NUMBER
trick, step by step.

## 26. Trees and recursive queries (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A table that points at itself: `boss_id` (review of the self join: each person beside their boss's name) | |
| 2 | One self join goes one level up; a chain of four needs a loop | Joining three times "just in case" |
| 3 | `WITH RECURSIVE` again (review of topic 15): a start part, UNION ALL, a repeating part | |
| 4 | Walk down the tree from the Principal, with a `depth` column | |
| 5 | Walk up from Mr Das to the top: his chain of bosses | |
| 6 | Everyone under Mr Khan (the whole Science branch) | Only finding his direct team |
| 7 | A path as text: `CONCAT(path, ' > ', name)` | `||`, which MySQL reads as OR (quirk, review) |
| 8 | The stop condition: without `WHERE n < 5`, the loop never ends (quiz, never run) | |
| 9 | Recursion beyond trees: a series of numbers or dates to join against (ties to topic 23's empty months) | |

Try it: a family tree of four people, walked from the top. Boss: how many
people under each head.

## 27. Changing data in bulk (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `INSERT INTO ... SELECT`: copy rows from a query (archive old orders) | Listing columns in a different order than the SELECT |
| 2 | `CREATE TABLE ... AS SELECT`: a new table from a query | Thinking it copies keys and constraints (it doesn't) |
| 3 | `UPDATE` with a subquery: set each student's marks from another table | A subquery that returns two rows → error |
| 4 | `DELETE ... WHERE id IN (SELECT ...)`: delete what a query finds | |
| 5 | Check first: run the SELECT, then turn it into the UPDATE or DELETE (review of transactions) | |
| 6 | **Upsert**: `INSERT ... ON CONFLICT (id) DO UPDATE`, add it or change it (quirk: MySQL's `ON DUPLICATE KEY UPDATE`) | Inserting a row that already exists → UNIQUE constraint |
| 7 | `ON CONFLICT DO NOTHING`: skip repeats quietly | |
| 8 | `ALTER TABLE ... ADD COLUMN ... DEFAULT 0`: old rows get the default | Expecting NULL when a DEFAULT is given |
| 9 | `RENAME COLUMN` and `DROP COLUMN`, and why apps change tables in small numbered steps ("migrations", in plain words) | |

Try it: a small stock table, then an upsert that adds and updates. Boss: a
bulk UPDATE inside BEGIN, checked with a SELECT, then ROLLBACK.

## 28. SQL's sharp corners (~24 cards)

Mostly predict and spot-the-bug cards: every idea is a surprise.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | `AND` binds tighter than `OR`: `WHERE city = 'Pune' OR city = 'Delhi' AND marks > 80` | Missing brackets |
| 2 | `NOT IN` with a NULL in the list finds nothing (review of topic 7, now in a real report) | |
| 3 | `NOT EXISTS` doesn't have that problem | |
| 4 | `NULL = NULL` isn't true; `IS DISTINCT FROM` compares NULLs as equal values (quirk: MySQL's `<=>`) | |
| 5 | `AVG` skips NULLs, so it isn't SUM / COUNT(*) | |
| 6 | `COUNT(DISTINCT city)` vs `COUNT(city)` (review) | |
| 7 | `BETWEEN` includes both ends | |
| 8 | `LIKE '_a%'`: `_` is any one character, so it matches more than you meant | |
| 9 | Text that looks like a number sorts as text: `'10' < '9'` | |
| 10 | Empty text `''` isn't NULL (except in Oracle: a fact) | |
| 11 | A LEFT JOIN that doubles rows when the right table has two matches | Totals that grow after a join |
| 12 | `VARCHAR(3)` isn't enforced in SQLite (quirk: PostgreSQL refuses, MySQL may cut) | |

Try it: a list with a NULL, NOT IN vs NOT EXISTS. Boss: AND/OR with and
without brackets.

## 29. How a query runs (~22 cards)

Inside the database, in plain words. Times and plans change from machine to
machine, so these are mostly quiz, true/false and put-in-order cards, plus
"same result" syntax cards.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | The order a query is worked out: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT (put-in-order card) | |
| 2 | Why WHERE can't use a SELECT name but ORDER BY can (review of the result sheet's CASE bug) | |
| 3 | The **optimiser**: you say what you want, the database picks how | |
| 4 | Reading every row (a scan) vs jumping to the right ones (an index) | |
| 5 | `WHERE UPPER(city) = 'PUNE'` can't use an index on city; `WHERE city = 'Pune'` can | Wrapping an indexed column in a function |
| 6 | Two ways to join, in plain words: a loop inside a loop, or a lookup table (hash join) | |
| 7 | The same question asked two ways (JOIN vs IN, WITH vs subquery) often runs the same way | Thinking the longer query is slower |
| 8 | `SELECT *` sends every column: name only what you need | |
| 9 | Readers and writers: how a database lets you read while someone else changes rows (snapshots, in plain words) | |
| 10 | Two people change the same row at once: the "lost update", and how a transaction stops it (quiz) | |

Try it: the same question written as a JOIN and as IN, with the same
result. Boss: put a query's clauses in the order the database works them out.

## 30. Stage 3 projects (~30 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | Camp streaks | practice: gaps with LAG, the ROW_NUMBER trick, longest streak, minutes per streak |
| 2 | Monthly wallet report | topups: months, totals, a pivot per student, share of each month, an empty month filled in |
| 3 | Org chart | staff: depth, each person's chain to the top, team sizes, a text path (arcade) |
| 4 | Clean import | a messy list: TRIM and LOWER, repeats found with ROW_NUMBER, then an upsert into a clean table |

As in stage 2: each part stands alone and adds one step (`added` marks new
lines); the finale is a try-it that makes its own small table.

Camp streaks must build on topic 25 without repeating it: topic 25 already
explained the label as "camp days missed so far", showed Meera and Riya both
getting label 1 (its boss), Riya's 95 and 90 minutes per streak, and her
longest streak with LIMIT 1. Every student's longest streak (two GROUP BY
steps) was only a quiz there, so the series can build it for real.

Org chart must build on topic 26 the same way: topic 26 already walked down
from Mrs Iyer with a level (`lvl`), listed everyone under Mr Khan, climbed
from Mr Das (and from Mr Bose, as a bug), showed Ms Pillai's text path (the
one quirk card), and counted each head's team (its boss: Mr Khan 3, Ms Rao
1). Left for the series: everyone's chain to the top, each level's
headcount, the deepest person, and a guard counter on real data.

---

## Facts for stage 3

About 40, history and world as before, only well-documented ones. Check
`history.json` and `world.json` first: stages 1 and 2 told 97 facts, and
STAGE2.md lists stage 2's.

Leads that fit this stage: pivot tables (Lotus Improv, then Excel's
PivotTable in 1994); Britain skipping 3–13 September 1752 when it changed
calendars; Unix time and the year 2038 problem; India's single time zone
(UTC+5:30); Edsger Dijkstra designing his shortest-path method in about 20
minutes in 1956; Euler and the bridges of Königsberg; the Ariane 5 overflow
(1996); Knight Capital's 2012 deployment that lost $440 million in 45
minutes; Oracle treating empty text as NULL; Pat Selinger's 1979 paper on
choosing query plans (System R); Postgres starting at Berkeley in 1986;
Jim Gray's Turing Award for transactions (1998).

Told in wave 10 (don't repeat): Lotus Improv and the PivotTable
(history-050), Britain's skipped days in 1752 (051), Julian day numbers
(052), Unix time from 1970 (053), India's one time zone (world-049), the
year 2038 problem (050), USS Yorktown's divide by zero (051), Excel's 29
February 1900 (052).

Told in wave 11: DiMaggio's 56-game streak (history-054), Gehrig and
Ripken's games in a row (055), Galton and the percentile (056), Nightingale's
wedge charts (057), the 200-day moving average (world-053), WMO climate
normals (054), WHO growth-chart percentiles (055), Alastair Cook's 159 Tests
in a row (056).

Told in wave 12: the bridges of Königsberg (history-058), Linnaeus's tree
of nature (059), McCallum's 1855 railway org chart (060), Dijkstra's
twenty-minute invention (061), Google's "Did you mean: recursion"
(world-057), India's PIN codes as a tree (058), Knight Capital's 2012
deployment (059), Toy Story 2's deleted files (060).

Told in wave 13: Hoare's billion-dollar mistake (history-062), the 1995
critique of isolation levels (063), Ariane 5's overflow (064), PostgreSQL
6.5 and MVCC (065), Oracle's '' as NULL (world-061), the NULL number plate
(062), MySQL's quiet cut and strict mode (063), PostgreSQL's genetic join
planner (064).

Told in wave 14: Pacioli's double-entry bookkeeping (history-066), Soundex
(067), Fellegi and Sunter's record linkage (068), the Peter Principle (069),
GitHub's streak counters (world-065), India's April financial year (066),
Aadhaar's biometric duplicate check (067), Null Island (068).

## Not in stage 3

Stored procedures, triggers, user accounts and permissions (GRANT), JSON
columns, full-text search, `LATERAL`, `ROLLUP` and `GROUPING SETS` (SQLite
has none of these), a `PIVOT` keyword (only some databases), and date
arithmetic beyond quirk cards. They may come in a separate pack (SQL for data
engineering).

## Decided

- **The three tables:** `practice`, `topups` and `staff`, as drafted above.
- **Dates as text** in `topups`; DATE columns and date functions only on
  quirk cards.
- **Topic 29** stays, mostly as quizzes.
- **Stage cover:** yes; the Codex prompt is in `art/BRIEF.md`, and the cover
  card goes in once the picture exists.
- **Timing:** wave 10 started straight away.
