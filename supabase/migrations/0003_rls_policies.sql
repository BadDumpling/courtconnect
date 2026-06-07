-- Migration: 0003_rls_policies.sql
-- Enables Row Level Security on all six core tables and creates all RLS policies.
-- Requirements: 2.4, 6.6, 5.2, 5.4, 5.5

-- ---------------------------------------------------------------------------
-- Enable RLS on all tables
-- ---------------------------------------------------------------------------
ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions             ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts                ENABLE ROW LEVEL SECURITY;
ALTER TABLE courts               ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections          ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- profiles policies
-- ---------------------------------------------------------------------------

-- Any authenticated user can read all profiles
CREATE POLICY "profiles: authenticated read"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

-- Users can only update their own profile row
CREATE POLICY "profiles: own update"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- sessions policies
-- ---------------------------------------------------------------------------

-- Any authenticated user can read all sessions
CREATE POLICY "sessions: authenticated read"
  ON sessions FOR SELECT
  TO authenticated
  USING (true);

-- Only the creator can insert a session (creator_id must equal the caller)
CREATE POLICY "sessions: creator insert"
  ON sessions FOR INSERT
  TO authenticated
  WITH CHECK (creator_id = auth.uid());

-- Only the creator can delete their own session
CREATE POLICY "sessions: creator delete"
  ON sessions FOR DELETE
  TO authenticated
  USING (creator_id = auth.uid());

-- ---------------------------------------------------------------------------
-- session_participants policies
-- ---------------------------------------------------------------------------

-- Any authenticated user can read participant records
CREATE POLICY "participants: authenticated read"
  ON session_participants FOR SELECT
  TO authenticated
  USING (true);

-- Users can only insert a participant row for themselves
CREATE POLICY "participants: join own"
  ON session_participants FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can only remove themselves from a session
CREATE POLICY "participants: leave own"
  ON session_participants FOR DELETE
  TO authenticated
  USING (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- posts policies
-- ---------------------------------------------------------------------------

-- Any authenticated user can read all posts
CREATE POLICY "posts: authenticated read"
  ON posts FOR SELECT
  TO authenticated
  USING (true);

-- Users can only insert posts authored by themselves
CREATE POLICY "posts: author insert"
  ON posts FOR INSERT
  TO authenticated
  WITH CHECK (author_id = auth.uid());

-- Users can only delete their own posts
CREATE POLICY "posts: author delete"
  ON posts FOR DELETE
  TO authenticated
  USING (author_id = auth.uid());

-- ---------------------------------------------------------------------------
-- courts policies
-- ---------------------------------------------------------------------------

-- Courts are read-only reference data; any authenticated user can read them
CREATE POLICY "courts: authenticated read"
  ON courts FOR SELECT
  TO authenticated
  USING (true);

-- ---------------------------------------------------------------------------
-- connections policies
-- ---------------------------------------------------------------------------

-- Any authenticated user can read all connection records
CREATE POLICY "connections: authenticated read"
  ON connections FOR SELECT
  TO authenticated
  USING (true);

-- Users can only create a connection request where they are the requester
CREATE POLICY "connections: requester insert"
  ON connections FOR INSERT
  TO authenticated
  WITH CHECK (requester_id = auth.uid());
