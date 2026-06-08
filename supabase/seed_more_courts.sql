-- ============================================================================
-- Additional courts seed — run this AFTER setup.sql to add many more courts.
-- Safe to run on top of the existing 15 seeded courts.
-- ============================================================================

INSERT INTO courts (name, address, sports, latitude, longitude) VALUES
  -- NEW YORK / NORTHEAST
  ('USTA Billie Jean King Tennis Center', 'Flushing, NY 11368', '{tennis}', 40.7499, -73.8454),
  ('McCarren Park Courts', 'Brooklyn, NY 11211', '{tennis,pickleball}', 40.7204, -73.9501),
  ('Hudson River Park Pickleball', 'New York, NY 10014', '{pickleball}', 40.7340, -74.0110),
  ('Boston Common Tennis', 'Boston, MA 02116', '{tennis}', 42.3551, -71.0657),
  ('Cambridge Pickleball Club', 'Cambridge, MA 02139', '{pickleball}', 42.3626, -71.0843),
  ('Philadelphia FDR Park Courts', 'Philadelphia, PA 19145', '{tennis,pickleball}', 39.9012, -75.1855),
  ('Washington DC East Potomac', 'Washington, DC 20024', '{tennis,pickleball}', 38.8693, -77.0210),

  -- SOUTHEAST
  ('Atlanta Piedmont Park Courts', 'Atlanta, GA 30309', '{tennis,pickleball}', 33.7851, -84.3739),
  ('Charlotte Freedom Park Tennis', 'Charlotte, NC 28203', '{tennis}', 35.1936, -80.8475),
  ('Orlando Demetree Pickleball', 'Orlando, FL 32806', '{pickleball}', 28.5089, -81.3700),
  ('Tampa Riverfront Courts', 'Tampa, FL 33602', '{tennis,pickleball}', 27.9420, -82.4590),
  ('Nashville Centennial Park Tennis', 'Nashville, TN 37203', '{tennis}', 36.1490, -86.8130),

  -- MIDWEST
  ('Minneapolis Lake Calhoun Courts', 'Minneapolis, MN 55408', '{tennis,pickleball}', 44.9483, -93.3080),
  ('Detroit Belle Isle Tennis', 'Detroit, MI 48207', '{tennis}', 42.3390, -82.9810),
  ('Columbus Goodale Park Pickleball', 'Columbus, OH 43215', '{pickleball}', 39.9790, -83.0090),
  ('Kansas City Loose Park Courts', 'Kansas City, MO 64112', '{tennis,pickleball}', 39.0370, -94.5920),
  ('St. Louis Forest Park Tennis', 'St. Louis, MO 63110', '{tennis}', 38.6360, -90.2840),

  -- SOUTH / TEXAS
  ('Dallas Kiest Park Courts', 'Dallas, TX 75211', '{tennis,pickleball}', 32.7180, -96.8730),
  ('Houston Memorial Park Tennis', 'Houston, TX 77007', '{tennis}', 29.7640, -95.4360),
  ('San Antonio McFarlin Pickleball', 'San Antonio, TX 78212', '{pickleball}', 29.4680, -98.4920),
  ('Phoenix Encanto Park Courts', 'Phoenix, AZ 85007', '{tennis,pickleball}', 33.4720, -112.0890),

  -- MOUNTAIN / WEST
  ('Salt Lake Liberty Park Tennis', 'Salt Lake City, UT 84105', '{tennis}', 40.7460, -111.8730),
  ('Boulder Pearl Street Pickleball', 'Boulder, CO 80302', '{pickleball}', 40.0190, -105.2780),
  ('Las Vegas Sunset Park Courts', 'Las Vegas, NV 89120', '{tennis,pickleball}', 36.0640, -115.1180),

  -- WEST COAST
  ('San Francisco Golden Gate Park Tennis', 'San Francisco, CA 94118', '{tennis}', 37.7690, -122.4830),
  ('San Francisco Mission Pickleball', 'San Francisco, CA 94110', '{pickleball}', 37.7599, -122.4148),
  ('San Diego Balboa Park Courts', 'San Diego, CA 92101', '{tennis,pickleball}', 32.7310, -117.1490),
  ('Sacramento McKinley Park Tennis', 'Sacramento, CA 95816', '{tennis}', 38.5750, -121.4660),
  ('Portland Grant Park Pickleball', 'Portland, OR 97212', '{pickleball}', 45.5410, -122.6260),
  ('San Jose Almaden Courts', 'San Jose, CA 95120', '{tennis,pickleball}', 37.2360, -121.8600);

-- ============================================================================
-- Done — your map now has ~45 courts across the country.
-- ============================================================================
