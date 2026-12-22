-- Minutes coded at the summer coding camp (stage 3), by camp day 1 to 6.
-- `day` is a plain number, so streaks can be found with arithmetic that works
-- in every database. Riya came on days 1, 2, 3, then 5 and 6 (two streaks
-- with a gap); Meera on days 2 and 3; Dev only on day 4. Minutes all differ.
CREATE TABLE practice (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students (id),
  day INTEGER NOT NULL,
  minutes INTEGER NOT NULL
);
INSERT INTO practice (id, student_id, day, minutes) VALUES (1, 1, 1, 30);
INSERT INTO practice (id, student_id, day, minutes) VALUES (2, 1, 2, 45);
INSERT INTO practice (id, student_id, day, minutes) VALUES (3, 1, 3, 20);
INSERT INTO practice (id, student_id, day, minutes) VALUES (4, 3, 2, 60);
INSERT INTO practice (id, student_id, day, minutes) VALUES (5, 3, 3, 25);
INSERT INTO practice (id, student_id, day, minutes) VALUES (6, 6, 4, 35);
INSERT INTO practice (id, student_id, day, minutes) VALUES (7, 1, 5, 40);
INSERT INTO practice (id, student_id, day, minutes) VALUES (8, 1, 6, 50);
