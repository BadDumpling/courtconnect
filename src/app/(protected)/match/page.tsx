import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import MatchClient from '@/components/match/MatchClient'
import type { Profile } from '@/types'

export default async function MatchPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch the current user's own profile to get their sports preferences
  const { data: ownProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const ownSports = (ownProfile as Profile | null)?.sports ?? []

  // Fetch all other profiles as candidates
  const { data: rawCandidates } = await supabase
    .from('profiles')
    .select('*')
    .neq('id', user.id)

  const allCandidates = (rawCandidates ?? []) as Profile[]

  // Keep only candidates who share at least one sport with the current user.
  // If the user has no sports set, show everyone.
  const matchingCandidates =
    ownSports.length === 0
      ? allCandidates
      : allCandidates.filter((candidate) =>
          candidate.sports.some((sport) => ownSports.includes(sport))
        )

  const candidates = matchingCandidates.map((candidate) => ({
    id: candidate.id,
    display_name: candidate.display_name,
    sports: candidate.sports,
    skill_level: candidate.skill_level,
  }))

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-gray-900">Find Players</h1>
      <MatchClient candidates={candidates} />
    </main>
  )
}
