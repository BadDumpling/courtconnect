'use client'

import type { Court } from '@/types'

interface CourtPopupProps {
  court: Court
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export default function CourtPopup({ court }: CourtPopupProps) {
  return (
    <div>
      <strong>{court.name}</strong>
      <br />
      {court.address}
      <br />
      {court.sports.map(capitalize).join(', ')}
    </div>
  )
}
