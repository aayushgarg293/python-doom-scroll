# SQL pack: stage 4, the analyst's toolbox

The map for topics 31–38. The reader has finished stage 3: they can pivot,
handle dates, walk trees, find streaks, change data in bulk, and they know
SQL's sharp corners and roughly how a query runs. Stage 4 is the toolbox for
real work and for job interviews: **totals and subtotals** in one report,
**percentiles and medians**, querying **many-to-many** data, the classic
**interview questions** (two topics), how **analytics databases** are shaped,
and **reading and tidying other people's SQL**. It ends with mini projects.
The writers work from this file, so change it here first.

**Status:** approved (open questions answered with the defaults below). Wave 15 is written: topics 31–32 (47 cards) and 8 facts, 931 cards in the pack. Wave 16 is written too: topics 33–34 (48 cards) and 8 facts, 987 cards in the pack. Next: wave 17.

## What stays the same

- One idea per card, plain words, jargon explained the first time.
- About 2/3 active cards (predict, quiz, true/false, spot the bug, put in
  order), 1/3 teaching cards. One arcade boss per topic, a try-it card last
  (self-contained: it makes its own little table).
- Facts every 5 cards; code up to 7 lines of 34 characters (try-it cards
  and series finales up to 12).
- Standard SQL only, checked in SQLite and cross-checked in DuckDB; real
  differences between PostgreSQL, MySQL and SQLite get a `quirk`.
- **Review built in.** Stage 4 leans on everything before it: GROUP BY and
  UNION in the subtotals, window functions in the percentiles and the
  interview classics, self joins and NOT EXISTS in the many-to-many queries.
- **Not repeated:** stage 2 already taught table design (one fact in one
  place, link tables, keys) and SQL injection with parameters; stage 3 taught
  streaks, LAG/LEAD reports and NTILE. Stage 4 builds on them.

## What's new

- **Levels.** Stage 4 cards are level 4, the harder ones and each boss
  level 5. (The app treats level as a tag; nothing else changes.)
- **Three small tables**, each built for one job. Adding them changes no
  earlier card (none names them).

  **courses** (after-school courses, each run by a teacher from `staff`)

  | id | title | staff_id |
  |---|---|---|
  | 1 | Python | 4 (Mr Bose) |
  | 2 | SQL | 5 (Ms Pillai) |
  | 3 | Chess | 7 (Ms Gill) |
  | 4 | Drawing | 3 (Ms Rao) |

  **enrolments** (who takes which course: a link table, `PRIMARY KEY
  (student_id, course_id)`)

  | student_id | course_id |
  |---|---|
  | 1 | 1 |
  | 1 | 2 |
  | 1 | 3 |
  | 3 | 1 |
  | 3 | 2 |
  | 2 | 2 |
  | 6 | 1 |
  | 6 | 3 |

  Built-in shapes: Riya takes every course anyone takes (Python, SQL,
  Chess), so "who takes them all?" has one answer, and nobody takes
  Drawing, so LEFT JOIN finds it. Pairs who share courses: Riya and Meera
  two (Python, SQL), Riya and Dev two (Python, Chess), and three pairs share
  one (Riya and Arjun, Meera and Arjun, Meera and Dev). Kabir and Zoya
  take none (stage 1 cards delete them, and an enrolment would block that).
  Python and SQL have 3 each (a tie on purpose), Chess 2.

  **pay** (monthly salary of each staff member, in rupees, all different)

  | staff_id | salary |
  |---|---|
  | 1 | 120000 |
  | 2 | 90000 |
  | 3 | 85000 |
  | 4 | 70000 |
  | 5 | 95000 |
  | 6 | 40000 |
  | 7 | 60000 |

  Built-in shapes: Ms Pillai (95,000) earns more than her boss Mr Khan
  (90,000), the classic "earns more than their manager" answer; the second
  highest salary is hers too. Science (Mr Khan's branch) pays 295,000 in
  all, Arts 145,000. Kept apart from `staff` so no stage 3 card changes.

- **Checker work**, by wave:
  - Wave 15: the three tables join the dataset (`data/courses.sql`,
    `enrolments.sql`, `pay.sql`) and `tables.json` is rebuilt.
    `MEDIAN(...)` and `PERCENTILE_CONT` need a quirk: this SQLite and DuckDB
    both have MEDIAN, PostgreSQL and MySQL don't (PostgreSQL writes
    `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY marks)`, MySQL has neither).
    `ROLLUP`, `CUBE` and `GROUPING SETS` get a clear message ("SQLite has
    none of these: teach it in a quiz, and build totals with UNION ALL")
    instead of today's "a strict database disagrees".
  - Wave 18: `before` for SQL cards, as the Python pack has it: a syntax
    card shows the old query dimmed above the new one, and the checker
    requires both to return exactly the same table. For the "tidy this
    query" topic.

## The waves

| Wave | Topics | Cards (approx.) | Checker / app work |
|---|---|---|---|
| 15 | 31 Totals and subtotals, 32 Percentiles and medians | 44 | the three tables, MEDIAN and ROLLUP rules, the cover card |
| 16 | 33 Many-to-many, 34 Interview classics I | 46 | none expected |
| 17 | 35 Interview classics II, 36 How analytics databases are shaped | 44 | none expected |
| 18 | 37 Reading and tidying SQL | 22 | `before` for SQL cards |
| 19 | 38 Stage 4 projects (series) | 32 | none expected |

That's about 190 path cards plus about 40 facts, so the pack grows from 876
to about **1,105 cards**. After each wave: a new build, a few days of use,
then adjust the next wave.

---

## 31. Totals and subtotals (~22 cards)

Reports usually want the detail *and* the totals. ROLLUP does this in
PostgreSQL and MySQL, but not SQLite, so the cards build totals with
UNION ALL, which works everywhere, and meet ROLLUP in a quiz.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | A grand-total row under a GROUP BY report: `UNION ALL SELECT 'All', SUM(...)` | |
| 2 | Keeping the total at the bottom: a sort column (`0` for rows, `1` for the total) | ORDER BY name putting "All" in the middle |
| 3 | Subtotals per group and a grand total (two UNION ALLs) | |
| 4 | The total must match: the sum of the parts equals the grand total (a check query) | |
| 5 | A total column beside each row: `SUM(price) OVER ()` (review), and its share | |
| 6 | A subtotal beside each row: `SUM(...) OVER (PARTITION BY category)` | |
| 7 | Counting rows and totals in one pass with CASE (review of the pivot) | |
| 8 | ROLLUP and GROUPING SETS: what they do, which databases have them (quiz, quirk) | |
| 9 | NULL in a total row: COALESCE for the label | A NULL label nobody understands |

Try it: a tiny expenses table with per-category subtotals and a grand total.
Boss: subtotals and a grand total in the right order.

## 32. Percentiles and medians (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | The median in plain words: the middle value (marks: 74 and 82, so 78) | Thinking the average is the middle |
| 2 | Average vs median when one value is far away (a big order) | |
| 3 | Finding the middle by hand: ROW_NUMBER and COUNT, then the middle row(s) | Forgetting the even-count case |
| 4 | `PERCENT_RANK()`: where each row sits, from 0 to 1 | |
| 5 | `CUME_DIST()`: the share of rows at or below this one | Mixing it up with PERCENT_RANK |
| 6 | Quartiles with NTILE(4) (review), and why they're only roughly quartiles on 6 rows | |
| 7 | "Top 10%" in words and in SQL | |
| 8 | MEDIAN and PERCENTILE_CONT exist in some databases only (quiz, quirk) | |
| 9 | A percentile within each group (PARTITION BY) | |

Try it: your own test scores, with each one's percentile. Boss: median of
an even count, done by hand.

## 33. Many-to-many in practice (~22 cards)

Stage 2 explained *why* a link table exists. This topic *queries* one.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Reading `enrolments`: one row per student-course pair | |
| 2 | Two joins to get names on both sides | Joining enrolments to students only |
| 3 | Counting per course, including a course nobody takes (LEFT JOIN from courses) | Counting with an inner join and losing Drawing |
| 4 | Students who take no course (NOT EXISTS) | |
| 5 | Who takes both Python and SQL (two ways: INTERSECT, and HAVING COUNT(DISTINCT ...) = 2) | WHERE course = 1 AND course = 2 finding nobody |
| 6 | Who takes every course anyone takes ("relational division" in plain words) | |
| 7 | Pairs of students who share a course (self join on enrolments, `a.student_id < b.student_id`) | Listing each pair twice |
| 8 | Which teacher has the most students (three joins) | |
| 9 | A list of courses per student with STRING_AGG (quirk: MySQL writes GROUP_CONCAT) | |

Try it: a tiny "who likes which film" table. Boss: who shares the most
courses with Riya?

## 34. Interview classics I (~24 cards)

The questions that come up again and again, each with the tidy answer and
the trap. Most use `pay` and `staff`.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | The second highest salary: `MAX` below the `MAX` | `ORDER BY ... LIMIT 1` giving the highest |
| 2 | The Nth highest with DENSE_RANK (ties count once) | ROW_NUMBER skipping a tied value |
| 3 | The Nth highest with LIMIT and OFFSET (and its tie trap) | |
| 4 | Who earns more than their boss (two joins of `pay`, one of `staff`) | |
| 5 | Find duplicates: GROUP BY ... HAVING COUNT(*) > 1 | |
| 6 | Delete duplicates but keep one (ROW_NUMBER in a WITH, review) | Deleting every copy |
| 7 | Top 2 per group (ROW_NUMBER, PARTITION BY) | LIMIT 2 on the whole table |
| 8 | Highest paid in each branch (the tree plus `pay`) | |
| 9 | Employees with no reports under them (NOT EXISTS, review) | NOT IN with Mrs Iyer's NULL |

Try it: a tiny salaries table with the classic three: second highest,
duplicates, top per team. Boss: the Nth highest with a tie.

## 35. Interview classics II (~22 cards)

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Missing ids: which numbers are skipped (a recursive count, EXCEPT) | |
| 2 | Above the average of their own group (a correlated subquery, then the window way) | Comparing with the overall average |
| 3 | First and last per group (FIRST_VALUE / a MIN-MAX join) | |
| 4 | Running percentage of the total (review of running totals) | |
| 5 | Each row compared with the group's best (`MAX(...) OVER (PARTITION BY ...)` minus the value) | |
| 6 | Rows where the value rose from the last one (LAG, review) | |
| 7 | Swap two values in one UPDATE with CASE | Two UPDATEs overwriting each other |
| 8 | "Customers who ordered every day they visited" style questions with HAVING | |
| 9 | Reading the question carefully: "at least", "only", "every" (quiz) | |

Try it: the full classic on a tiny table: above their team's average.
Boss: second highest per group.

## 36. How analytics databases are shaped (~22 cards)

Mostly quiz and true/false, with a few queries on the dataset seen as a
little analytics database.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Two jobs: running an app (many small changes) vs answering questions (big reads): OLTP and OLAP in plain words | |
| 2 | Fact tables (what happened: `orders`) and dimension tables (who and what: `students`, `menu`) | |
| 3 | The star schema: one fact table in the middle, dimensions around it | |
| 4 | Measures (numbers you add up) and dimensions (things you group by) | Adding up an id |
| 5 | A wide, flattened table for reports (CREATE TABLE ... AS a join, review) and its cost | |
| 6 | Summary tables: totals saved once, refreshed later (and going stale) | |
| 7 | Rows stored together vs columns stored together; why column stores (like DuckDB) read reports fast | |
| 8 | The grain: what one row of a fact table means | Mixing daily and monthly rows |
| 9 | Slowly changing data: a price that changes, kept with from/to (light) | Overwriting history |

Try it: a tiny star (a sales fact table and a product table) and a report
across it. Boss: what's the grain of this table?

## 37. Reading and tidying SQL (~22 cards)

Uses `before` (wave 18): the old query dimmed above the tidy one, checked to
return the same table.

| # | Idea | Mistake it targets |
|---|---|---|
| 1 | Reading a query from FROM outwards (review of the order a query runs) | |
| 2 | One clause per line, keywords in capitals | |
| 3 | Clear aliases (`s` for students) vs mystery letters (`a`, `b`, `c`) | |
| 4 | A nested subquery turned into WITH steps with names | |
| 5 | Repeated CASE logic moved into one WITH step | |
| 6 | `SELECT *` replaced with the columns needed (review) | |
| 7 | Comments: `--` for why, not what | |
| 8 | Same result, simpler query: dropping a needless DISTINCT or join | A DISTINCT hiding a join bug |
| 9 | Spot what a messy query does before running it (predict) | |

Try it: tidy a messy query of your own and check both return the same.
Boss: which tidy version returns the same as the mess?

## 38. Stage 4 projects (~32 cards, as series)

| # | Series | Builds on |
|---|---|---|
| 1 | Course report | courses, enrolments: counts, shares, the course nobody takes, a median |
| 2 | Interview drill (arcade) | pay, staff: one classic per part, with its trap |
| 3 | Canteen dashboard | orders and menu as a star: subtotals, a grand total, percentiles |
| 4 | Refactor the monster | one messy report, tidied part by part, checked with `before` |

As before: each part stands alone and adds one step (`added` marks new
lines); the finale is a try-it that makes its own small table.

## Facts for stage 4

About 40, history and world as before, only well-documented ones. Check
`history.json` and `world.json` first: stages 1–3 told 137 facts, and the
STAGE files list what each wave told.

Leads that fit this stage: Ralph Kimball and the star schema (*The Data
Warehouse Toolkit*, 1996); Bill Inmon, "the father of the data warehouse";
E. F. Codd coining OLAP (1993); Teradata's early warehouses; C-Store and
column stores (2005), Vertica, DuckDB's start at CWI in Amsterdam (2018–19);
the median in Francis Galton's work and Laplace; Florence Nightingale's
statistics (only what earlier waves didn't tell); job interviews and SQL
(well-documented surveys only, e.g. Stack Overflow's survey ranking SQL
among the most used languages); Hadoop and Google's MapReduce paper (2004);
Hive bringing SQL to Hadoop (Facebook, 2008); the "SQL is dead / SQL is
back" story of NoSQL (only documented milestones).

Told in wave 15: Galton's ox and the median (history-070), Daniels'
average airmen (071), Benford's law (072), Gray's data cube (073), the Bill
Gates joke and median income (world-069), JEE Main percentiles (070),
Bradman's 99.94 (071), Excel's SUBTOTAL (072).

Told in wave 16: the Netflix Prize (history-074), Amazon's item-to-item
recommendations (075), the Erdős number (076), Codd's division (077),
Six Degrees of Kevin Bacon (world-073), LeetCode 176 (074), Dhoni and the
IPL (075), Facebook's TAO (076).

## Not in stage 4

Stored procedures, triggers, user accounts and permissions (GRANT), JSON
columns, full-text search, `LATERAL`, and running SQL from an app's code
(stage 2 told the injection story). They may come in a separate pack (SQL for
data engineering), where the checker would need a real PostgreSQL.

## Decided

- **The theme:** the analyst's and interview toolbox; data-engineering
  features stay out.
- **The three tables:** `courses`, `enrolments` and `pay`, as drafted above.
- **Two interview topics** (34 and 35).
- **Stage cover:** yes; the Codex prompt is in `art/BRIEF.md`, and the cover
  card goes in once the picture exists.
- **Timing:** wave 15 started straight away.
