-- Migration: 0001_initial_schema.sql
-- Creates all six core tables for the Tennis & Pickleball Social Web App.
-- Requirements: 1.5, 3.1, 3.3, 4.1, 5.1, 6.2, 7.1, 8.1

-- ---------------------------------------------------------------------------
-- profiles
-- Stores public user data. A row is created automatically via trigger when a
-- new auth.users record is inserted (see 0002_trigger.sql).
-- ---------------------------------------------------------------------------
CREATE TABLE profiles (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 50),
  bio          TEXT DEFAULT '',
  skill_level  TEXT CHECK (skill_level IN ('beginner', 'intermediate', 'advanced')),
  sports       TEXT[] DEFAULT '{}',  -- e.g. '{tennis,pickleball}'
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- sessions
-- Scheduled game events created by authenticated users.
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- session_participants
-- Junction table linking users to sessions they have joined.
-- Composite primary key prevents duplicate join records.
-- ---------------------------------------------------------------------------
CREATE TABLE session_participants (
  session_id UUID NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  user_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  joined_at  TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (session_id, user_id)
);

-- ---------------------------------------------------------------------------
-- posts
-- Community feed entries authored by authenticated users.
-- ---------------------------------------------------------------------------
CREATE TABLE posts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  body       TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 500),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- courts
-- Court locations — read-only reference data populated via seed.sql.
-- No FK dependencies; standalone reference table.
-- ---------------------------------------------------------------------------
CREATE TABLE courts (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name      TEXT NOT NULL,
  address   TEXT NOT NULL,
  sports    TEXT[] NOT NULL,  -- e.g. '{tennis}', '{pickleball}', '{tennis,pickleball}'
  latitude  FLOAT8 NOT NULL,
  longitude FLOAT8 NOT NULL
);

-- ---------------------------------------------------------------------------
-- connections
-- Records connection requests between players.
-- UNIQUE constraint on (requester_id, target_id) prevents duplicate requests.
-- CHECK constraint prevents self-connections.
-- ---------------------------------------------------------------------------
CREATE TABLE connections (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (requester_id, target_id),
  CHECK (requester_id <> target_id)
);
