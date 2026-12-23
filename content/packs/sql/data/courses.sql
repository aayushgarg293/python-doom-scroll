-- After-school courses (stage 4), each run by a teacher from staff.
-- Nobody enrols in Drawing, so a LEFT JOIN from courses finds it.
CREATE TABLE courses (
  id INTEGER PRIMARY KEY,
  title VARCHAR(20) NOT NULL,
  staff_id INTEGER NOT NULL REFERENCES staff (id)
);
INSERT INTO courses (id, title, staff_id) VALUES (1, 'Python', 4);
INSERT INTO courses (id, title, staff_id) VALUES (2, 'SQL', 5);
INSERT INTO courses (id, title, staff_id) VALUES (3, 'Chess', 7);
INSERT INTO courses (id, title, staff_id) VALUES (4, 'Drawing', 3);
