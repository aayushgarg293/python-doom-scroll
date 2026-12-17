-- Two tests, Maths and Science (stage 2). Kabir and Zoya missed both.
-- Ties on purpose, for ranking cards: Meera and Dev share the top Maths
-- score, Arjun and Meera the middle Science one.
CREATE TABLE exams (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students (id),
  subject VARCHAR(20) NOT NULL,
  score INTEGER NOT NULL
);
INSERT INTO exams (id, student_id, subject, score) VALUES (1, 1, 'Maths', 78);
INSERT INTO exams (id, student_id, subject, score) VALUES (2, 2, 'Maths', 70);
INSERT INTO exams (id, student_id, subject, score) VALUES (3, 3, 'Maths', 92);
INSERT INTO exams (id, student_id, subject, score) VALUES (4, 6, 'Maths', 92);
INSERT INTO exams (id, student_id, subject, score) VALUES (5, 1, 'Science', 88);
INSERT INTO exams (id, student_id, subject, score) VALUES (6, 2, 'Science', 81);
INSERT INTO exams (id, student_id, subject, score) VALUES (7, 3, 'Science', 81);
INSERT INTO exams (id, student_id, subject, score) VALUES (8, 6, 'Science', 75);
