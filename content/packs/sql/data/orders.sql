-- Who ordered what at the canteen. Arjun and Zoya ordered nothing,
-- and nobody ordered Gulab Jamun: handy for LEFT JOIN cards.
CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  student_id INTEGER NOT NULL REFERENCES students (id),
  item_id INTEGER NOT NULL REFERENCES menu (id),
  qty INTEGER NOT NULL
);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (1, 1, 1, 2);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (2, 1, 2, 1);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (3, 3, 4, 1);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (4, 4, 1, 1);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (5, 6, 5, 2);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (6, 3, 2, 2);
INSERT INTO orders (id, student_id, item_id, qty) VALUES (7, 4, 3, 3);
