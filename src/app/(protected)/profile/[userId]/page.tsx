import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Sport } from '@/types'

interface PublicProfilePageProps {
  params: Promise<{ userId: string }>
}

/**
 * Public Profile page — Server Component.
 * Displays a read-only view of any user's profile.
 * Satisfies Requirement 3.1.
 */
export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { userId } = await params
  const supabase = await createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (!profile) {
    notFound()
  }

  const displayName: string = profile.display_name ?? 'Player'
  const bio: string = profile.bio ?? ''
  const skillLevel: string | null = profile.skill_level ?? null
  const sports: Sport[] = profile.sports ?? []

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        {/* Display name */}
        <h1 className="text-3xl font-bold text-gray-900">{displayName}</h1>

        {/* Sport preference badges */}
        {sports.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2" aria-label="Sport preferences">
            {sports.map((sport) => (
              <span
                key={sport}
                className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold capitalize ${
                  sport === 'tennis'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {sport}
              </span>
            ))}
          </div>
        )}

        {/* Skill level */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Skill Level
          </h2>
          <p className="mt-1 capitalize text-gray-900">
            {skillLevel ?? 'Not set'}
          </p>
        </div>

        {/* Bio */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">
            Bio
          </h2>
          <p className="mt-1 text-gray-700 leading-relaxed">
            {bio.trim() || 'No bio yet.'}
          </p>
        </div>
      </div>
    </main>
  )
}
