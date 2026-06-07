'use client'

import { useState, useTransition } from 'react'
import { joinSession, leaveSession } from '@/app/actions/sessions'

interface SessionCardProps {
  session: {
    id: string
    sport: 'tennis' | 'pickleball'
    title: string
    location_name: string
    description: string
    scheduled_at: string
    max_players: number
    creator_id: string
    participant_count: number
  }
  currentUserId: string
  isParticipant: boolean
}

function formatScheduledAt(isoString: string): string {
  const date = new Date(isoString)
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

export default function SessionCard({
  session,
  currentUserId,
  isParticipant,
}: SessionCardProps) {
  const [actionError, setActionError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const isFull =
    session.participant_count >= session.max_players && !isParticipant

  const showJoin = !isParticipant && session.participant_count < session.max_players
  const showLeave = isParticipant

  function handleJoin() {
    setActionError(null)
    startTransition(async () => {
      const result = await joinSession(session.id)
      if ('error' in result) {
        setActionError(result.error)
      }
    })
  }

  function handleLeave() {
    setActionError(null)
    startTransition(async () => {
      const result = await leaveSession(session.id)
      if ('error' in result) {
        setActionError(result.error)
      }
    })
  }

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Header row: sport badge + title */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {/* Sport badge */}
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              session.sport === 'tennis'
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-green-100 text-green-800'
            }`}
          >
            {session.sport.charAt(0).toUpperCase() + session.sport.slice(1)}
          </span>

          {/* Title */}
          <h3 className="mt-1.5 text-base font-bold text-gray-900">
            {session.title}
          </h3>
        </div>

        {/* Participant count */}
        <div className="shrink-0 text-sm font-medium text-gray-500">
          {session.participant_count} / {session.max_players} players
        </div>
      </div>

      {/* Date/time */}
      <p className="mt-2 text-sm text-gray-500">
        {formatScheduledAt(session.scheduled_at)}
      </p>

      {/* Location with pin icon */}
      <div className="mt-1.5 flex items-center gap-1.5 text-sm text-gray-600">
        {/* Pin icon (inline SVG) */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4 shrink-0 text-gray-400"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 0 0 .281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C14.842 15.01 17 12.42 17 9A7 7 0 1 0 3 9c0 3.42 2.157 6.01 3.354 7.584a13.731 13.731 0 0 0 2.758 2.199l.018.008.006.003ZM10 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
            clipRule="evenodd"
          />
        </svg>
        <span className="truncate">{session.location_name}</span>
      </div>

      {/* Optional description */}
      {session.description && (
        <p className="mt-3 text-sm text-gray-700 whitespace-pre-wrap break-words">
          {session.description}
        </p>
      )}

      {/* Action area */}
      <div className="mt-4 flex items-center gap-3">
        {showJoin && (
          <button
            onClick={handleJoin}
            disabled={isPending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Joining…' : 'Join'}
          </button>
        )}

        {showLeave && (
          <button
            onClick={handleLeave}
            disabled={isPending}
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? 'Leaving…' : 'Leave'}
          </button>
        )}

        {isFull && (
          <span className="inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-500">
            Full
          </span>
        )}
      </div>

      {/* Action error */}
      {actionError && (
        <p
          className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700"
          role="alert"
        >
          {actionError}
        </p>
      )}
    </article>
  )
}
