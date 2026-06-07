import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import SessionsClient from '@/components/sessions/SessionsClient'
import type { SessionData } from '@/components/sessions/SessionsClient'

export default async function SessionsPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch upcoming sessions with participant join
  const { data: rawSessions } = await supabase
    .from('sessions')
    .select('*, session_participants(user_id)')
    .gte('scheduled_at', new Date().toISOString())
    .order('scheduled_at', { ascending: true })

  // Transform raw rows into the SessionData shape, deriving computed fields
  const sessions: SessionData[] = (rawSessions ?? []).map((session) => {
    const participants = (
      session.session_participants as { user_id: string }[] | null
    ) ?? []

    return {
      id: session.id,
      sport: session.sport,
      title: session.title,
      location_name: session.location_name,
      description: session.description,
      scheduled_at: session.scheduled_at,
      max_players: session.max_players,
      creator_id: session.creator_id,
      participant_count: participants.length,
      isParticipant: participants.some((p) => p.user_id === user.id),
    }
  })

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      {/* Page header */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Sessions</h1>
        <Link
          href="/sessions/new"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Create Session
        </Link>
      </div>

      {/* Client component handles filtering and rendering */}
      <SessionsClient sessions={sessions} currentUserId={user.id} />
    </main>
  )
}
