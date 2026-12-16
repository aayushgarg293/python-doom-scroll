-- The college canteen's menu. Prices are in rupees.
CREATE TABLE menu (
  id INTEGER PRIMARY KEY,
  item VARCHAR(30) NOT NULL UNIQUE,
  category VARCHAR(20) NOT NULL,
  price INTEGER NOT NULL
);
INSERT INTO menu (id, item, category, price) VALUES (1, 'Chai', 'Drink', 15);
INSERT INTO menu (id, item, category, price) VALUES (2, 'Samosa', 'Snack', 20);
INSERT INTO menu (id, item, category, price) VALUES (3, 'Vada Pav', 'Snack', 25);
INSERT INTO menu (id, item, category, price) VALUES (4, 'Masala Dosa', 'Meal', 60);
INSERT INTO menu (id, item, category, price) VALUES (5, 'Lassi', 'Drink', 40);
INSERT INTO menu (id, item, category, price) VALUES (6, 'Gulab Jamun', 'Sweet', 30);
