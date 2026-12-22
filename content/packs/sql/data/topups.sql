-- Money added to canteen wallets (stage 3), with dates written as text in
-- YYYY-MM-DD form: it sorts, compares and cuts (SUBSTRING(day, 1, 7) is the
-- month) the same way in every database. Three months: July 500, August 260,
-- September 70. Two days have two top-ups each, so "sort by day" has ties.
-- Kabir and Zoya have none: stage 1 cards delete them.
CREATE TABLE topups (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students (id),
  day VARCHAR(10) NOT NULL,
  amount INTEGER NOT NULL
);
INSERT INTO topups (id, student_id, day, amount) VALUES (1, 1, '2026-07-03', 100);
INSERT INTO topups (id, student_id, day, amount) VALUES (2, 3, '2026-07-03', 200);
INSERT INTO topups (id, student_id, day, amount) VALUES (3, 6, '2026-07-15', 50);
INSERT INTO topups (id, student_id, day, amount) VALUES (4, 1, '2026-07-28', 150);
INSERT INTO topups (id, student_id, day, amount) VALUES (5, 6, '2026-08-02', 120);
INSERT INTO topups (id, student_id, day, amount) VALUES (6, 3, '2026-08-02', 80);
INSERT INTO topups (id, student_id, day, amount) VALUES (7, 2, '2026-08-19', 60);
INSERT INTO topups (id, student_id, day, amount) VALUES (8, 1, '2026-09-01', 70);
