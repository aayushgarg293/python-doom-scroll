-- Who reports to whom at the college (stage 3): a tree. boss_id points back
-- into the same table; the Principal has no boss. Four levels deep (Mr Das,
-- Mr Bose, Mr Khan, Mrs Iyer); Science has 3 people under its head, Arts 1.
-- Rows are added top down, since a row can only point at one already there.
CREATE TABLE staff (
  id INTEGER PRIMARY KEY,
  name VARCHAR(20) NOT NULL,
  role VARCHAR(20) NOT NULL,
  boss_id INTEGER REFERENCES staff (id)
);
INSERT INTO staff (id, name, role, boss_id) VALUES (1, 'Mrs Iyer', 'Principal', NULL);
INSERT INTO staff (id, name, role, boss_id) VALUES (2, 'Mr Khan', 'Head of Science', 1);
INSERT INTO staff (id, name, role, boss_id) VALUES (3, 'Ms Rao', 'Head of Arts', 1);
INSERT INTO staff (id, name, role, boss_id) VALUES (4, 'Mr Bose', 'Physics teacher', 2);
INSERT INTO staff (id, name, role, boss_id) VALUES (5, 'Ms Pillai', 'Chemistry teacher', 2);
INSERT INTO staff (id, name, role, boss_id) VALUES (6, 'Mr Das', 'Lab assistant', 4);
INSERT INTO staff (id, name, role, boss_id) VALUES (7, 'Ms Gill', 'History teacher', 3);
