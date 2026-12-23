-- Six students at a college in India. Marks are out of 100.
-- club is NULL for a student who hasn't joined one.
CREATE TABLE students (
  id INTEGER PRIMARY KEY,
  name VARCHAR(30) NOT NULL,
  city VARCHAR(30) NOT NULL,
  marks INTEGER NOT NULL,
  club VARCHAR(30)
);
INSERT INTO students (id, name, city, marks, club) VALUES (1, 'Riya', 'Pune', 82, 'Music');
INSERT INTO students (id, name, city, marks, club) VALUES (2, 'Arjun', 'Delhi', 67, NULL);
INSERT INTO students (id, name, city, marks, club) VALUES (3, 'Meera', 'Chennai', 91, 'Coding');
INSERT INTO students (id, name, city, marks, club) VALUES (4, 'Kabir', 'Pune', 74, 'Coding');
INSERT INTO students (id, name, city, marks, club) VALUES (5, 'Zoya', 'Mumbai', 58, NULL);
INSERT INTO students (id, name, city, marks, club) VALUES (6, 'Dev', 'Delhi', 88, 'Music');
