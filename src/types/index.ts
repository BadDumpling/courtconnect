// Shared TypeScript types matching the database schema

// Union types
export type Sport = 'tennis' | 'pickleball';
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced';

// Database table interfaces

export interface Profile {
  id: string;
  display_name: string;
  bio: string;
  skill_level: SkillLevel | null;
  sports: Sport[];
  created_at: string;
}

export interface Session {
  id: string;
  creator_id: string;
  sport: Sport;
  title: string;
  location_name: string;
  description: string;
  scheduled_at: string;
  max_players: number;
  created_at: string;
}

export interface SessionParticipant {
  session_id: string;
  user_id: string;
  joined_at: string;
}

export interface Post {
  id: string;
  author_id: string;
  body: string;
  created_at: string;
}

export interface Court {
  id: string;
  name: string;
  address: string;
  sports: Sport[];
  latitude: number;
  longitude: number;
}

export interface Connection {
  id: string;
  requester_id: string;
  target_id: string;
  created_at: string;
}

// Composite / extended types

/**
 * A session enriched with its participant list.
 * `participants` can be the full profile array (when loaded with join)
 * or a numeric count (for lightweight list views).
 */
export interface SessionWithParticipants extends Session {
  participants: Profile[] | number;
}

/**
 * A post enriched with the author's display name.
 */
export interface PostWithAuthor extends Post {
  author_display_name: string;
}
