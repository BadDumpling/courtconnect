# CourtConnect — Tennis & Pickleball Social App

CourtConnect is a social web app that helps tennis and pickleball players find
each other, organize games, and build a local community. Players create a
profile, schedule sessions, post to a shared feed, discover nearby courts on a
map, and connect with other players who match their sport and skill level.

## Features

- **Accounts** — Email/password sign up and login with a customizable player
  profile (display name, bio, skill level, and sports).
- **Sessions** — Create and browse scheduled games, then join open sessions up
  to their player limit.
- **Community Feed** — Post short updates and read what other players are
  sharing.
- **Courts Map** — Explore nearby tennis and pickleball courts on an interactive
  map.
- **Player Matching** — Find and connect with players who share your sport and
  skill level.

## Tech Stack

- **Next.js 14** (App Router, Server Actions)
- **Supabase** (Postgres, Auth, Row Level Security)
- **Tailwind CSS**
- **React-Leaflet** (interactive courts map)
- **Vercel** (hosting & deployment)

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create a Supabase project**

   Go to [supabase.com](https://supabase.com), sign in, and create a new
   project. Wait for the database to finish provisioning.

3. **Run the database migrations**

   Open the Supabase dashboard → **SQL Editor**, then run each of the following
   files **in order**. Copy the contents of each file into a new query and run
   it before moving to the next:

   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_trigger.sql`
   3. `supabase/migrations/0003_rls_policies.sql`
   4. `supabase/seed.sql`

   The migrations create all tables, the profile-creation trigger, and the row
   level security policies. The seed file populates the courts reference data.

4. **Configure environment variables**

   Copy the example environment file and fill in your project's credentials:

   ```bash
   cp .env.local .env.local.bak   # optional backup
   ```

   Edit `.env.local` and set the following two values:

   ```
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

   Find both values in the Supabase dashboard → **Project Settings → API**.
   `NEXT_PUBLIC_SUPABASE_URL` is the **Project URL**, and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` is the **anon / public** API key.

5. **Important Supabase Auth setting**

   In the Supabase dashboard → **Authentication → Providers → Email**, disable
   **"Confirm email"**. This lets students sign in immediately after registering
   without waiting for an email verification link — ideal for quick classroom
   testing.

6. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy to Vercel

1. **Push to GitHub**

   Create a GitHub repository and push your project to it.

2. **Import the repo at Vercel**

   Go to [vercel.com](https://vercel.com), click **Add New → Project**, and
   import your GitHub repository. Vercel auto-detects the Next.js framework.

3. **Add environment variables**

   In the Vercel project settings → **Environment Variables**, add the same two
   variables from your local setup:

   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. **Deploy**

   Click **Deploy**. When the build finishes, Vercel gives you a shareable URL
   (for example, `https://your-app.vercel.app`).

5. **Update Supabase URL configuration**

   In the Supabase dashboard → **Authentication → URL Configuration**, add your
   Vercel URL to the **Site URL** and the redirect **allow-list**. This ensures
   authentication and redirects work correctly on the deployed site.

## Sharing with the Class

Share your Vercel URL with classmates. Each person registers their own account
directly on the site — no extra setup needed on their end. Everyone shares the
same community feed, sessions, courts, and player directory.
