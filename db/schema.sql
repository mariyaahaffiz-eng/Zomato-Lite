-- Zomato Lite schema.
-- Facts are stored. Answers are computed.
-- There is deliberately no average_rating and no latest_review column.

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS menu_items;
DROP TABLE IF EXISTS restaurants;

CREATE TABLE restaurants (
  id               SERIAL PRIMARY KEY,
  name             TEXT NOT NULL,
  cuisine          TEXT NOT NULL,
  area             TEXT NOT NULL,
  description      TEXT NOT NULL,
  image_url        TEXT NOT NULL,
  image_alt        TEXT NOT NULL,
  price_for_two    INTEGER NOT NULL CHECK (price_for_two >= 0),
  delivery_minutes INTEGER NOT NULL CHECK (delivery_minutes > 0),
  distance_km      NUMERIC(3, 1) NOT NULL CHECK (distance_km >= 0),
  latitude         NUMERIC(9, 6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude        NUMERIC(9, 6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  address          TEXT NOT NULL,
  map_url          TEXT NOT NULL,
  opening_hours    TEXT NOT NULL,
  is_veg           BOOLEAN NOT NULL DEFAULT FALSE,
  tags             TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE menu_items (
  id            SERIAL PRIMARY KEY,
  restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  category      TEXT NOT NULL,
  name          TEXT NOT NULL,
  description   TEXT NOT NULL DEFAULT '',
  price         INTEGER NOT NULL CHECK (price >= 0),
  is_veg        BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE reviews (
  id             SERIAL PRIMARY KEY,
  restaurant_id  INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
  rating         INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment        TEXT NOT NULL,
  helpful_count  INTEGER NOT NULL DEFAULT 0 CHECK (helpful_count >= 0),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX restaurants_cuisine_idx ON restaurants (cuisine);
CREATE INDEX menu_items_restaurant_idx ON menu_items (restaurant_id);
CREATE INDEX reviews_restaurant_created_idx
  ON reviews (restaurant_id, created_at DESC);

-- Eight sample restaurants. Photos are Pexels demo images.
-- All eight places sit in and around Sector 32, Noida. Coordinates and
-- distances (measured from Sector 32) are approximate demo values, not survey data.
INSERT INTO restaurants (
  id, name, cuisine, area, description, image_url, image_alt,
  price_for_two, delivery_minutes, distance_km, latitude, longitude,
  address, map_url, opening_hours, is_veg, tags
) VALUES
  (
    1, 'Ludhiana Burrito', 'Indian', 'Sector 32',
    'Indian-style burritos wrapped fresh to order — smoky paneer, slow-cooked chicken, and house salsas.',
    'https://images.pexels.com/photos/461198/pexels-photo-461198.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'Two burritos packed with grilled chicken, peppers, rice, and lime.',
    450, 28, 0.2, 28.565500, 77.337500,
    'Shop 12, Sector 32 Market, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=Ludhiana+Burrito+Sector+32+Noida',
    '11:00 am – 11:00 pm, daily', FALSE,
    ARRAY['Burritos', 'North Indian', 'Quick bites']
  ),
  (
    2, 'Punjab Grill House', 'North Indian', 'Sector 18',
    'Tandoori classics, slow-simmered curries, and fresh naan from the clay oven.',
    'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'A spread of Indian curries, tandoori chicken, and fresh naan.',
    700, 35, 1.3, 28.570800, 77.326200,
    '14, Sector 18 Market, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=Punjab+Grill+House+Sector+18+Noida',
    '12:00 pm – 11:30 pm, daily', FALSE,
    ARRAY['Tandoori', 'Curries', 'Family dining']
  ),
  (
    3, 'The Green Tiffin', 'Indian', 'Sector 29',
    'Home-style vegetarian thalis and grain bowls, packed with seasonal vegetables and dal.',
    'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'A colourful grain bowl with roasted vegetables, greens, and tomatoes.',
    350, 22, 1.3, 28.575300, 77.344500,
    '8, Sector 29 Market, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=The+Green+Tiffin+Sector+29+Noida',
    '8:00 am – 9:30 pm, Mon–Sat', TRUE,
    ARRAY['Thali', 'Home-style', 'Pure veg']
  ),
  (
    4, 'Bombay Sandwich Co.', 'Street Food', 'Sector 27',
    'Mumbai-style toasties, chaat, and cutting chai for a quick, unfussy lunch.',
    'https://images.pexels.com/photos/70497/pexels-photo-70497.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'A stacked sandwich with melted cheese, lettuce, and a side of fries.',
    250, 18, 2.1, 28.584000, 77.333000,
    '3, Sector 27 Market, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=Bombay+Sandwich+Co.+Sector+27+Noida',
    '9:00 am – 10:00 pm, daily', TRUE,
    ARRAY['Sandwiches', 'Chaat', 'Budget friendly']
  ),
  (
    5, 'Curry & Co.', 'North Indian', 'Sector 34',
    'Fragrant biryanis, soft kebabs, and curries built for sharing.',
    'https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'A rich orange curry served with fresh naan and coriander.',
    600, 30, 1.3, 28.558800, 77.348200,
    '22, Sector 34 Main Road, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=Curry+%26+Co.+Sector+34+Noida',
    '12:00 pm – 12:00 am, daily', FALSE,
    ARRAY['Biryani', 'Kebabs', 'Late night']
  ),
  (
    6, 'Saffron Street', 'Mughlai', 'Sector 35',
    'Mughlai favourites and slow-cooked kormas in a quiet, warmly lit room.',
    'https://images.pexels.com/photos/262959/pexels-photo-262959.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'Grilled fish with herbs, lemon, and fresh greens on a white plate.',
    850, 40, 1.3, 28.554500, 77.340500,
    '5, Sector 35, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=Saffron+Street+Sector+35+Noida',
    '1:00 pm – 11:00 pm, Tue–Sun', FALSE,
    ARRAY['Mughlai', 'Date night', 'Fine dining']
  ),
  (
    7, 'Dosa Junction', 'South Indian', 'Sector 16',
    'Crisp dosas, soft idlis, and filter coffee served the way they should be.',
    'https://images.pexels.com/photos/5560763/pexels-photo-5560763.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'Two crisp golden dosas on a banana leaf with chutneys and sambar.',
    300, 20, 2.4, 28.579000, 77.318500,
    '11, Sector 16 Market, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=Dosa+Junction+Sector+16+Noida',
    '7:30 am – 10:30 pm, daily', TRUE,
    ARRAY['Dosa', 'Idli', 'Filter coffee']
  ),
  (
    8, 'The Cake Room', 'Desserts', 'Sector 33',
    'Small-batch cakes, buttery pastries, and a short brunch menu for a slow afternoon.',
    'https://images.pexels.com/photos/376464/pexels-photo-376464.jpeg?auto=compress&cs=tinysrgb&w=1200',
    'A stack of pancakes with berries, caramel, and cream.',
    400, 25, 0.8, 28.570500, 77.343800,
    '2, Sector 33, Noida, Uttar Pradesh 201301',
    'https://www.google.com/maps/search/?api=1&query=The+Cake+Room+Sector+33+Noida',
    '9:00 am – 8:00 pm, daily', TRUE,
    ARRAY['Cakes', 'Coffee', 'Desserts']
  );

SELECT setval('restaurants_id_seq', 8, true);

-- Menu items make dish search possible, and feed the detail page later.
INSERT INTO menu_items (
  id, restaurant_id, category, name, description, price, is_veg
) VALUES
  (1, 1, 'Burritos', 'Paneer Tikka Burrito', 'Charred paneer, peppers, rice, and mint chutney.', 260, TRUE),
  (2, 1, 'Burritos', 'Chicken Makhani Burrito', 'Chicken in a creamy tomato makhani sauce with rice and peppers.', 320, FALSE),
  (3, 1, 'Burritos', 'Aloo Masala Burrito', 'Potato, peas, and spices with rice and fresh salsa.', 220, TRUE),
  (4, 1, 'Sides', 'Masala Fries', 'Crispy fries tossed in chaat masala.', 150, TRUE),
  (5, 1, 'Drinks', 'Salted Lassi', 'Chilled, lightly salted yoghurt drink.', 90, TRUE),

  (6, 2, 'Tandoor', 'Paneer Tikka', 'Smoky paneer cubes with peppers and onion.', 320, TRUE),
  (7, 2, 'Tandoor', 'Tandoori Chicken (Half)', 'Charred chicken with mint chutney and lemon.', 420, FALSE),
  (8, 2, 'Curries', 'Dal Makhani', 'Black lentils simmered overnight with butter and cream.', 280, TRUE),
  (9, 2, 'Curries', 'Butter Chicken', 'Chicken in a silky tomato and butter gravy.', 420, FALSE),
  (10, 2, 'Breads', 'Garlic Naan', 'Fresh naan brushed with garlic butter.', 80, TRUE),

  (11, 3, 'Thali', 'Everyday Veg Thali', 'Dal, seasonal sabzi, rice, roti, salad, and papad.', 260, TRUE),
  (12, 3, 'Thali', 'Deluxe Tiffin', 'A larger thali with paneer, dal, rice, roti, and dessert.', 340, TRUE),
  (13, 3, 'Bowls', 'Rajma Chawal Bowl', 'Rajma, steamed rice, onion, and a squeeze of lemon.', 220, TRUE),
  (14, 3, 'Bowls', 'Curd Rice Bowl', 'Soft rice with yoghurt, curry leaves, and pomegranate.', 180, TRUE),
  (15, 3, 'Sides', 'Salad & Papad', 'Cucumber, tomato, onion, and crisp papad.', 60, TRUE),

  (16, 4, 'Sandwiches', 'Bombay Masala Toast', 'Mumbai-style masala, chutney, and cheese on toasted bread.', 140, TRUE),
  (17, 4, 'Sandwiches', 'Paneer Chilli Toast', 'Spiced paneer and chilli on toasted bread.', 180, TRUE),
  (18, 4, 'Chaat', 'Sev Puri', 'Puffed rice, sev, tamarind, and mint.', 120, TRUE),
  (19, 4, 'Chaat', 'Dahi Puri', 'Crisp puris with yoghurt, tamarind, and sev.', 140, TRUE),
  (20, 4, 'Drinks', 'Cutting Chai', 'Strong, milky tea in a small glass.', 40, TRUE),

  (21, 5, 'Biryani', 'Hyderabadi Chicken Biryani', 'Long-grain rice, chicken, saffron, and fried onion.', 380, FALSE),
  (22, 5, 'Biryani', 'Veg Dum Biryani', 'Layered rice with vegetables, saffron, and whole spices.', 300, TRUE),
  (23, 5, 'Kebabs', 'Galouti Kebab', 'Soft minced meat kebabs with sheermal.', 360, FALSE),
  (24, 5, 'Kebabs', 'Paneer Malai Tikka', 'Paneer in a mild cream and cardamom marinade.', 320, TRUE),
  (25, 5, 'Curries', 'Rogan Josh', 'Slow-cooked lamb in a Kashmiri chilli gravy.', 420, FALSE),

  (26, 6, 'Starters', 'Dahi Ke Kebab', 'Hung curd and cheese kebabs with mint chutney.', 340, TRUE),
  (27, 6, 'Starters', 'Murgh Malai Tikka', 'Chicken skewers in a cream and cardamom marinade.', 420, FALSE),
  (28, 6, 'Mains', 'Lucknowi Mutton Korma', 'Slow-cooked mutton in a rich, aromatic gravy.', 620, FALSE),
  (29, 6, 'Mains', 'Shahi Paneer', 'Paneer in a mild cashew and saffron gravy.', 420, TRUE),
  (30, 6, 'Desserts', 'Shahi Tukda', 'Fried bread with saffron milk, nuts, and cream.', 220, TRUE),

  (31, 7, 'Dosas', 'Masala Dosa', 'Crisp dosa with spiced potato, sambar, and chutney.', 180, TRUE),
  (32, 7, 'Dosas', 'Ghee Podi Dosa', 'Dosa with ghee, podi, and a side of sambar.', 220, TRUE),
  (33, 7, 'Dosas', 'Cheese Dosa', 'Dosa with melted cheese and chutney.', 240, TRUE),
  (34, 7, 'Tiffin', 'Idli Sambar', 'Steamed idlis with sambar and coconut chutney.', 120, TRUE),
  (35, 7, 'Drinks', 'Filter Coffee', 'South Indian filter coffee with frothy milk.', 80, TRUE),

  (36, 8, 'Cakes', 'Basque Cheesecake Slice', 'Creamy cheesecake with a caramelised top.', 320, TRUE),
  (37, 8, 'Cakes', 'Chocolate Truffle Slice', 'Dark chocolate cake with a soft truffle centre.', 280, TRUE),
  (38, 8, 'Brunch', 'Buttermilk Pancakes', 'Buttermilk pancakes with berries and maple syrup.', 260, TRUE),
  (39, 8, 'Bakes', 'Butter Croissant', 'Flaky butter croissant baked in-house.', 160, TRUE),
  (40, 8, 'Coffee', 'Flat White', 'Double-shot flat white with silky milk.', 220, TRUE);

SELECT setval('menu_items_id_seq', 40, true);

-- Reviews are the facts. The average is computed from them on every request.
INSERT INTO reviews (
  id, restaurant_id, rating, comment, helpful_count, created_at
) VALUES
  (101, 1, 5, 'The paneer burrito is genuinely unreal — smoky, spicy, and packed properly. I add extra salsa.', 12, NOW() - INTERVAL '8 days'),
  (102, 1, 4, 'Really good food, but the wait was longer than the app suggested. Worth it if you are not in a rush.', 3, NOW() - INTERVAL '6 days'),
  (103, 1, 4, 'Solid. Would repeat.', 1, NOW() - INTERVAL '2 days'),

  (104, 2, 5, 'The dal makhani tastes like it has been simmering all day. Garlic naan was hot and properly charred.', 18, NOW() - INTERVAL '5 days'),
  (105, 2, 4, 'Generous portions and friendly staff. The tandoori chicken was a little dry at the edges.', 6, NOW() - INTERVAL '9 days'),
  (106, 2, 5, 'Our go-to for family dinners. Book ahead on weekends.', 9, NOW() - INTERVAL '14 days'),

  (107, 3, 5, 'The everyday thali is honest, fresh food. Exactly what I want on a working afternoon.', 14, NOW() - INTERVAL '3 days'),
  (108, 3, 5, 'Best rajma chawal in the area. The ghee on top is not a mistake.', 11, NOW() - INTERVAL '7 days'),
  (109, 3, 4, 'Lovely home-style food, though the delivery took a little longer than promised.', 2, NOW() - INTERVAL '12 days'),

  (110, 4, 4, 'The masala toast is messy in the best way. Ask for extra chutney.', 7, NOW() - INTERVAL '4 days'),
  (111, 4, 5, 'Fast, cheap, and consistently good. The dahi puri travels surprisingly well.', 5, NOW() - INTERVAL '8 days'),
  (112, 4, 3, 'Tasty, but my sandwich arrived a bit soggy.', 1, NOW() - INTERVAL '15 days'),

  (113, 5, 4, 'The biryani is fragrant and the portion is huge. Could use a little more raita.', 8, NOW() - INTERVAL '2 days'),
  (114, 5, 4, 'Galouti kebabs were soft and well spiced. Delivery was quicker than expected.', 4, NOW() - INTERVAL '6 days'),
  (115, 5, 5, 'Rogan Josh had real depth. This is the one I order when I want a proper dinner.', 12, NOW() - INTERVAL '10 days'),
  (116, 5, 3, 'Good flavours, but the veg biryani was a bit oily for me.', 0, NOW() - INTERVAL '18 days'),

  (117, 6, 5, 'The mutton korma is rich without being heavy. Lovely for a slow dinner.', 10, NOW() - INTERVAL '1 day'),
  (118, 6, 4, 'Beautiful food and warm service. Portions are small for the price.', 3, NOW() - INTERVAL '5 days'),
  (119, 6, 5, 'Shahi paneer was excellent — creamy but still spicy. Shahi tukda is worth saving room for.', 7, NOW() - INTERVAL '11 days'),
  (120, 6, 4, 'A reliable place for a nice meal. The room gets loud on weekends.', 2, NOW() - INTERVAL '20 days'),

  (121, 7, 5, 'Crisp dosa, proper sambar, and filter coffee that actually tastes like filter coffee.', 16, NOW() - INTERVAL '3 days'),
  (122, 7, 4, 'The ghee podi dosa is excellent. Seating is limited, so takeaway is easier.', 4, NOW() - INTERVAL '9 days'),
  (123, 7, 4, 'Good value and quick delivery. Idlis were soft and still warm.', 6, NOW() - INTERVAL '13 days');

SELECT setval('reviews_id_seq', 123, true);
