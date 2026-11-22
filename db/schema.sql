-- Zomato-Lite schema.
-- Two tables, nothing else. Notice what is NOT here:
-- no average_rating column and no latest_review column.
-- Those are answers computed from reviews, not facts we store.

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS restaurants;

CREATE TABLE restaurants (
  id        SERIAL PRIMARY KEY,
  name      TEXT NOT NULL,
  cuisine   TEXT NOT NULL,
  area      TEXT NOT NULL
);

CREATE TABLE reviews (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id),
  rating        INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment       TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- One restaurant, with a fixed id so the URLs in this session are predictable.
INSERT INTO restaurants (id, name, cuisine, area)
VALUES (1, 'Ludhiana Burrito', 'Indian', 'Sector 32');

SELECT setval('restaurants_id_seq', 1, true);

-- Three reviews, a few days apart, so "latest" means something.
INSERT INTO reviews (id, restaurant_id, rating, comment, created_at)
VALUES
  (101, 1, 5, 'Paneer burrito is unreal', NOW() - INTERVAL '8 days'),
  (102, 1, 4, 'Good, but slow service', NOW() - INTERVAL '6 days'),
  (103, 1, 4, 'Solid. Would repeat.', NOW() - INTERVAL '2 days');

SELECT setval('reviews_id_seq', 103, true);
