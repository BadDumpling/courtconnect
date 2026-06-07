-- Seed data for courts table
-- Requirements: 7.1, 7.3, 7.4
-- 15 realistic US court locations spread across major cities
-- Mix of tennis-only, pickleball-only, and dual-sport courts

INSERT INTO courts (id, name, address, sports, latitude, longitude) VALUES

  -- NEW YORK CITY
  (gen_random_uuid(), 'Central Park Tennis Center', '93rd St & West Dr, New York, NY 10024', '{tennis}', 40.7896, -73.9622),
  (gen_random_uuid(), 'Riverside Park Pickleball Courts', 'Riverside Dr & W 72nd St, New York, NY 10023', '{pickleball}', 40.7795, -73.9878),
  (gen_random_uuid(), 'Prospect Park Tennis & Pickleball', 'Prospect Park W & 3rd St, Brooklyn, NY 11215', '{tennis,pickleball}', 40.6602, -73.9690),

  -- LOS ANGELES
  (gen_random_uuid(), 'Griffith Park Tennis Courts', '3700 Vermont Canyon Rd, Los Angeles, CA 90027', '{tennis}', 34.1184, -118.2976),
  (gen_random_uuid(), 'Venice Beach Pickleball Courts', '1800 Ocean Front Walk, Venice, CA 90291', '{pickleball}', 33.9850, -118.4695),
  (gen_random_uuid(), 'Holmby Park Tennis & Pickleball', '601 Club View Dr, Los Angeles, CA 90024', '{tennis,pickleball}', 34.0717, -118.4341),

  -- CHICAGO
  (gen_random_uuid(), 'Grant Park Tennis Courts', '337 E Randolph St, Chicago, IL 60601', '{tennis}', 41.8850, -87.6190),
  (gen_random_uuid(), 'Lincoln Park Pickleball Courts', '1301 W Wrightwood Ave, Chicago, IL 60614', '{pickleball}', 41.9296, -87.6448),

  -- AUSTIN, TX
  (gen_random_uuid(), 'Zilker Park Tennis Center', '2100 Barton Springs Rd, Austin, TX 78746', '{tennis}', 30.2669, -97.7742),
  (gen_random_uuid(), 'Austin Tennis & Pickleball Center', '7800 Johnny Morris Rd, Austin, TX 78724', '{tennis,pickleball}', 30.3167, -97.6498),

  -- MIAMI
  (gen_random_uuid(), 'Flamingo Park Tennis Center', '1000 12th St, Miami Beach, FL 33139', '{tennis}', 25.7806, -80.1376),
  (gen_random_uuid(), 'South Pointe Park Pickleball', '1 Washington Ave, Miami Beach, FL 33139', '{pickleball}', 25.7617, -80.1317),

  -- SEATTLE
  (gen_random_uuid(), 'Cal Anderson Park Tennis Courts', '1635 11th Ave, Seattle, WA 98122', '{tennis}', 47.6161, -122.3192),
  (gen_random_uuid(), 'Greenlake Pickleball & Tennis Complex', '7201 E Green Lake Dr N, Seattle, WA 98115', '{tennis,pickleball}', 47.6803, -122.3296),

  -- DENVER
  (gen_random_uuid(), 'City Park Tennis Courts', 'E 17th Ave & York St, Denver, CO 80206', '{tennis,pickleball}', 39.7484, -104.9493);
