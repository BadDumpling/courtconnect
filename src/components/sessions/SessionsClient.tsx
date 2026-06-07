'use client'

import { useState } from 'react'
import SessionCard from '@/components/sessions/SessionCard'
import SessionFilter from '@/components/sessions/SessionFilter'
import type { SportFilter } from '@/components/sessions/SessionFilter'

export interface SessionData {
  id: string
  sport: 'tennis' | 'pickleball'
  title: string
  location_name: string
  description: string
  scheduled_at: string
  max_players: number
  creator_id: string
  participant_count: number
  isParticipant: boolean
}

interface SessionsClientProps {
  sessions: SessionData[]
  currentUserId: string
}

export default function SessionsClient({
  sessions,
  currentUserId,
}: SessionsClientProps) {
  const [filter, setFilter] = useState<SportFilter>('all')

  const filteredSessions =
    filter === 'all'
      ? sessions
      : sessions.filter((s) => s.sport === filter)

  return (
    <div>
      {/* Filter controls */}
      <div className="mb-6">
        <SessionFilter value={filter} onChange={setFilter} />
      </div>

      {/* Session list or empty state */}
      {filteredSessions.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-gray-500">
            {filter === 'all'
              ? 'No upcoming sessions. Create one to get started!'
              : `No upcoming ${filter} sessions found.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSessions.map((session) => (
            <SessionCard
              key={session.id}
              session={{
                id: session.id,
                sport: session.sport,
                title: session.title,
                location_name: session.location_name,
                description: session.description,
                scheduled_at: session.scheduled_at,
                max_players: session.max_players,
                creator_id: session.creator_id,
                participant_count: session.participant_count,
              }}
              currentUserId={currentUserId}
              isParticipant={session.isParticipant}
            />
          ))}
        </div>
      )}
    </div>
  )
}
