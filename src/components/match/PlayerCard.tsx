'use client'

import { useState, useTransition } from 'react'
import { connectWithPlayer } from '@/app/actions/connections'

interface PlayerCardProps {
  player: {
    id: string
    display_name: string
    sports: ('tennis' | 'pickleball')[]
    skill_level: 'beginner' | 'intermediate' | 'advanced' | null
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export default function PlayerCard({ player }: PlayerCardProps) {
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleConnect() {
    setError(null)
    startTransition(async () => {
      const result = await connectWithPlayer(player.id)
      if ('error' in result) {
        setError(result.error)
      } else {
        setSuccessMessage(result.message)
      }
    })
  }

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      {/* Display name */}
      <h3 className="font-semibold text-gray-900">{player.display_name}</h3>

      {/* Sport preference badges */}
      {player.sports.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {player.sports.map((sport) => (
            <span
              key={sport}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                sport === 'tennis'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-green-100 text-green-800'
              }`}
            >
              {capitalize(sport)}
            </span>
          ))}
        </div>
      )}

      {/* Skill level */}
      <p className="mt-3 text-sm text-gray-600">
        <span className="font-medium text-gray-700">Skill level: </span>
        {player.skill_level ? capitalize(player.skill_level) : 'Not set'}
      </p>

      {/* Connect button / confirmation */}
      {successMessage ? (
        <p
          className="mt-4 rounded-lg border border-green-300 bg-green-50 px-3 py-2 text-sm text-green-700"
          role="status"
        >
          {successMessage}
        </p>
      ) : (
        <button
          onClick={handleConnect}
          disabled={isPending}
          className="mt-4 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Connecting…' : 'Connect'}
        </button>
      )}

      {/* Error message */}
      {error && (
        <p
          className="mt-3 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}
    </article>
  )
}
