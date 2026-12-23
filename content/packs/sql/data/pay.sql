-- Monthly salary of each staff member, in rupees (stage 4), all different.
-- Ms Pillai (95,000) earns more than her boss Mr Khan (90,000). Kept apart
-- from staff so no stage 3 card changes.
CREATE TABLE pay (
  staff_id INTEGER PRIMARY KEY REFERENCES staff (id),
  salary INTEGER NOT NULL
);
INSERT INTO pay (staff_id, salary) VALUES (1, 120000);
INSERT INTO pay (staff_id, salary) VALUES (2, 90000);
INSERT INTO pay (staff_id, salary) VALUES (3, 85000);
INSERT INTO pay (staff_id, salary) VALUES (4, 70000);
INSERT INTO pay (staff_id, salary) VALUES (5, 95000);
INSERT INTO pay (staff_id, salary) VALUES (6, 40000);
INSERT INTO pay (staff_id, salary) VALUES (7, 60000);
