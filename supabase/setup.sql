-- ============================================================================
-- CourtConnect — Complete Database Setup (run this ONE file in Supabase)
-- ============================================================================
-- This single script creates everything: tables, the signup trigger, row level
-- security policies, and seed court data.
--
-- HOW TO RUN:
--   1. Supabase dashboard -> SQL Editor -> New query
--   2. Paste this ENTIRE file
--   3. Click "Run"
--
-- It is SAFE TO RUN MORE THAN ONCE — it drops existing objects first, so you
-- can re-run it any time without "already exists" errors.
-- ============================================================================


-- ----------------------------------------------------------------------------
-- 0. Clean slate — drop existing objects so this script is re-runnable
-- ----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

DROP TABLE IF EXISTS connections CASCADE;
DROP TABLE IF EXISTS posts CASCADE;
DROP TABLE IF EXISTS session_participants CASCADE;
DROP TABLE IF EXISTS sessions CASCADE;
DROP TABLE IF EXISTS courts CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;


-- ----------------------------------------------------------------------------
-- 1. Tables
-- ----------------------------------------------------------------------------

CREATE TABLE profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 50),
  bio          TEXT DEFAULT '',
  skill_level  TEXT CHECK (skill_level IN ('beginner', 'intermediate', 'advanced')),
  sports       TEXT[] DEFAULT '{}',
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  sport         TEXT NOT NULL CHECK (sport IN ('tennis', 'pickleball')),
  title         TEXT NOT NULL,
  location_name TEXT NOT NULL,
  description   TEXT DEFAULT '',
  scheduled_at  TIMESTAMPTZ NOT NULL,
  max_players   INT NOT NULL CHECK (max_players BETWEEN 2 AND 10),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE session_participants (
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (session_id, user_id)
);

CREATE TABLE posts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body       TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE courts (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name      TEXT NOT NULL,
  address   TEXT NOT NULL,
  sports    TEXT[] NOT NULL,
  latitude  FLOAT8 NOT NULL,
  longitude FLOAT8 NOT NULL
);

CREATE TABLE connections (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (requester_id, target_id),
  CHECK (requester_id <> target_id)
);


-- ----------------------------------------------------------------------------
-- 2. Auto-create a profile row when a new user signs up
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    -- fall back to the email prefix if no display_name was provided
    COALESCE(
      NEW.raw_user_meta_data->>'display_name',
      split_part(NEW.email, '@', 1)
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ----------------------------------------------------------------------------
-- 3. Row Level Security
-- ----------------------------------------------------------------------------
ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions             ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts                ENABLE ROW LEVEL SECURITY;
ALTER TABLE courts               ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections          ENABLE ROW LEVEL SECURITY;

-- profiles
CREATE POLICY "profiles: authenticated read" ON profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles: own update"          ON profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- sessions
CREATE POLICY "sessions: authenticated read" ON sessions FOR SELECT TO authenticated USING (true);
CREATE POLICY "sessions: creator insert"      ON sessions FOR INSERT TO authenticated WITH CHECK (creator_id = auth.uid());
CREATE POLICY "sessions: creator delete"      ON sessions FOR DELETE TO authenticated USING (creator_id = auth.uid());

-- session_participants
CREATE POLICY "participants: authenticated read" ON session_participants FOR SELECT TO authenticated USING (true);
CREATE POLICY "participants: join own"            ON session_participants FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "participants: leave own"           ON session_participants FOR DELETE TO authenticated USING (user_id = auth.uid());

-- posts
CREATE POLICY "posts: authenticated read" ON posts FOR SELECT TO authenticated USING (true);
CREATE POLICY "posts: author insert"       ON posts FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid());
CREATE POLICY "posts: author delete"       ON posts FOR DELETE TO authenticated USING (author_id = auth.uid());

-- courts (read-only reference data)
CREATE POLICY "courts: authenticated read" ON courts FOR SELECT TO authenticated USING (true);

-- connections
CREATE POLICY "connections: authenticated read" ON connections FOR SELECT TO authenticated USING (true);
CREATE POLICY "connections: requester insert"    ON connections FOR INSERT TO authenticated WITH CHECK (requester_id = auth.uid());


-- ----------------------------------------------------------------------------
-- 4. Seed courts (15 locations across major US cities)
-- ----------------------------------------------------------------------------
INSERT INTO courts (name, address, sports, latitude, longitude) VALUES
  ('Central Park Tennis Center', '93rd St & West Dr, New York, NY 10024', '{tennis}', 40.7896, -73.9622),
  ('Riverside Park Pickleball Courts', 'Riverside Dr & W 72nd St, New York, NY 10023', '{pickleball}', 40.7795, -73.9878),
  ('Prospect Park Tennis & Pickleball', 'Prospect Park W & 3rd St, Brooklyn, NY 11215', '{tennis,pickleball}', 40.6602, -73.9690),
  ('Griffith Park Tennis Courts', '3700 Vermont Canyon Rd, Los Angeles, CA 90027', '{tennis}', 34.1184, -118.2976),
  ('Venice Beach Pickleball Courts', '1800 Ocean Front Walk, Venice, CA 90291', '{pickleball}', 33.9850, -118.4695),
  ('Holmby Park Tennis & Pickleball', '601 Club View Dr, Los Angeles, CA 90024', '{tennis,pickleball}', 34.0717, -118.4341),
  ('Grant Park Tennis Courts', '337 E Randolph St, Chicago, IL 60601', '{tennis}', 41.8850, -87.6190),
  ('Lincoln Park Pickleball Courts', '1301 W Wrightwood Ave, Chicago, IL 60614', '{pickleball}', 41.9296, -87.6448),
  ('Zilker Park Tennis Center', '2100 Barton Springs Rd, Austin, TX 78746', '{tennis}', 30.2669, -97.7742),
  ('Austin Tennis & Pickleball Center', '7800 Johnny Morris Rd, Austin, TX 78724', '{tennis,pickleball}', 30.3167, -97.6498),
  ('Flamingo Park Tennis Center', '1000 12th St, Miami Beach, FL 33139', '{tennis}', 25.7806, -80.1376),
  ('South Pointe Park Pickleball', '1 Washington Ave, Miami Beach, FL 33139', '{pickleball}', 25.7617, -80.1317),
  ('Cal Anderson Park Tennis Courts', '1635 11th Ave, Seattle, WA 98122', '{tennis}', 47.6161, -122.3192),
  ('Greenlake Pickleball & Tennis Complex', '7201 E Green Lake Dr N, Seattle, WA 98115', '{tennis,pickleball}', 47.6803, -122.3296),
  ('City Park Tennis Courts', 'E 17th Ave & York St, Denver, CO 80206', '{tennis,pickleball}', 39.7484, -104.9493);

-- ============================================================================
-- Done! Your database is ready. Now put your Project URL + anon key in
-- .env.local and restart the dev server.
-- ============================================================================
