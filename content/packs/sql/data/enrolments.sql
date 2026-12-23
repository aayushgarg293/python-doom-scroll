-- Who takes which course (stage 4): a link table, one row per pair.
-- Riya takes every course anyone takes; Kabir and Zoya take none (stage 1 cards delete them, and an enrolment would block that).
-- Python and SQL have 3 students each (a tie on purpose), Chess 2.
CREATE TABLE enrolments (
  student_id INTEGER NOT NULL REFERENCES students (id),
  course_id INTEGER NOT NULL REFERENCES courses (id),
  PRIMARY KEY (student_id, course_id)
);
INSERT INTO enrolments (student_id, course_id) VALUES (1, 1);
INSERT INTO enrolments (student_id, course_id) VALUES (1, 2);
INSERT INTO enrolments (student_id, course_id) VALUES (1, 3);
INSERT INTO enrolments (student_id, course_id) VALUES (3, 1);
INSERT INTO enrolments (student_id, course_id) VALUES (3, 2);
INSERT INTO enrolments (student_id, course_id) VALUES (2, 2);
INSERT INTO enrolments (student_id, course_id) VALUES (6, 1);
INSERT INTO enrolments (student_id, course_id) VALUES (6, 3);
