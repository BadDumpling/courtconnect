-- Migration: 0002_trigger.sql
-- Creates the trigger function and trigger that auto-creates a profiles row
-- whenever a new user is inserted into auth.users.
-- Requirements: 1.1

-- ---------------------------------------------------------------------------
-- handle_new_user()
-- Trigger function that inserts a matching row into public.profiles using
-- the new auth user's id and the display_name from their signup metadata.
-- SECURITY DEFINER runs the function with the privileges of its owner (postgres)
-- so the insert succeeds even though the calling session is the anon/service role.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ---------------------------------------------------------------------------
-- on_auth_user_created
-- Fires AFTER each INSERT on auth.users and calls handle_new_user() to
-- ensure every new auth account immediately has a corresponding profile row.
-- ---------------------------------------------------------------------------
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
