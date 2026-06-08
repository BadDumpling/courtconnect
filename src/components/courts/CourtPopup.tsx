'use client'

import Link from 'next/link'
import type { Court } from '@/types'

interface CourtPopupProps {
  court: Court
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export default function CourtPopup({ court }: CourtPopupProps) {
  // Default the scheduling sport to the court's first supported sport.
  const defaultSport = court.sports[0] ?? 'tennis'

  // Pre-fill the New Session form with this court's name and sport.
  const scheduleHref = `/sessions/new?location=${encodeURIComponent(
    court.name
  )}&sport=${encodeURIComponent(defaultSport)}`

  return (
    <div className="min-w-[180px]">
      <strong className="text-sm text-gray-900">{court.name}</strong>
      <p className="mt-0.5 text-xs text-gray-600">{court.address}</p>
      <p className="mt-0.5 text-xs text-gray-500">
        {court.sports.map(capitalize).join(', ')}
      </p>

      <Link
        href={scheduleHref}
        className="mt-2 inline-block rounded-md bg-green-600 px-3 py-1.5 text-xs font-semibold text-white no-underline transition hover:bg-green-700"
      >
        Schedule a game here
      </Link>
    </div>
  )
}
