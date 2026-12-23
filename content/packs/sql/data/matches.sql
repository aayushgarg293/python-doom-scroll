-- The college cricket league: one row per innings, the runs a team made
-- batting against an opponent.
CREATE TABLE matches (
  id INTEGER PRIMARY KEY,
  team VARCHAR(20) NOT NULL,
  opponent VARCHAR(20) NOT NULL,
  runs INTEGER NOT NULL
);
INSERT INTO matches (id, team, opponent, runs) VALUES (1, 'Tigers', 'Kings', 172);
INSERT INTO matches (id, team, opponent, runs) VALUES (2, 'Kings', 'Riders', 145);
INSERT INTO matches (id, team, opponent, runs) VALUES (3, 'Riders', 'Tigers', 188);
INSERT INTO matches (id, team, opponent, runs) VALUES (4, 'Tigers', 'Riders', 160);
INSERT INTO matches (id, team, opponent, runs) VALUES (5, 'Kings', 'Tigers', 201);
INSERT INTO matches (id, team, opponent, runs) VALUES (6, 'Riders', 'Kings', 133);
INSERT INTO matches (id, team, opponent, runs) VALUES (7, 'Tigers', 'Kings', 149);
