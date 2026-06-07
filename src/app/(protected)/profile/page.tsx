import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import ProfileEditForm from '@/components/ProfileEditForm'
import type { Session } from '@/types'

/**
 * Own Profile page — Server Component.
 * Satisfies Requirements 3.1, 3.4, 3.5.
 */
export default async function ProfilePage() {
  const supabase = await createClient()

  // Requirement 3.1: Authenticated user only
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch the user's profile row
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch sessions the user is involved in (created or joined), ordered by date desc
  // Join session_participants → sessions to cover both created and joined sessions.
  const { data: participantRows } = await supabase
    .from('session_participants')
    .select('sessions(*)')
    .eq('user_id', user.id)
    .order('joined_at', { ascending: false })
    .limit(10)

  // Unwrap nested session objects (Supabase types the nested select as any[])
  const sessions: Session[] = (participantRows ?? [])
    .map((row) => row.sessions as unknown as Session | null)
    .filter((s): s is Session => s !== null)

  const displayName = profile?.display_name ?? 'Player'
  const bio = profile?.bio ?? ''
  const skillLevel = profile?.skill_level ?? null
  const sports: string[] = profile?.sports ?? []

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page heading — Requirement 3.4 */}
      <h1 className="mb-8 text-3xl font-bold text-gray-900">{displayName}</h1>

      {/* Bio preview — Requirement 3.5 */}
      <p className="mb-8 text-gray-600 italic">
        {bio || 'Tell others about yourself...'}
      </p>

      {/* Two-column layout on desktop, stacked on mobile */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left column: Edit form */}
        <section aria-labelledby="edit-profile-heading">
          <h2
            id="edit-profile-heading"
            className="mb-4 text-xl font-semibold text-gray-800"
          >
            Edit Profile
          </h2>
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <ProfileEditForm
              initialDisplayName={displayName}
              initialBio={bio}
              initialSkillLevel={skillLevel}
              initialSports={sports}
            />
          </div>
        </section>

        {/* Right column: My Sessions */}
        <section aria-labelledby="my-sessions-heading">
          <h2
            id="my-sessions-heading"
            className="mb-4 text-xl font-semibold text-gray-800"
          >
            My Sessions
          </h2>

          {sessions.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm text-center text-gray-500">
              No sessions yet
            </div>
          ) : (
            <ul className="space-y-3">
              {sessions.map((session) => (
                <li
                  key={session.id}
                  className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  {/* Sport badge */}
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize mb-2 ${
                      session.sport === 'tennis'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {session.sport}
                  </span>

                  {/* Title */}
                  <p className="font-semibold text-gray-900 leading-tight">
                    {session.title}
                  </p>

                  {/* Date */}
                  <p className="mt-1 text-sm text-gray-500">
                    {new Date(session.scheduled_at).toLocaleDateString(undefined, {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>

                  {/* Location */}
                  <p className="mt-0.5 text-sm text-gray-500 flex items-center gap-1">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {session.location_name}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
