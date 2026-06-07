'use client'

import { useState } from 'react'
import MatchFilter, { type SkillFilter, type SportFilter } from './MatchFilter'
import PlayerCard from './PlayerCard'

interface Candidate {
  id: string
  display_name: string
  sports: ('tennis' | 'pickleball')[]
  skill_level: 'beginner' | 'intermediate' | 'advanced' | null
}

interface MatchClientProps {
  candidates: Candidate[]
}

export default function MatchClient({ candidates }: MatchClientProps) {
  const [skillValue, setSkillValue] = useState<SkillFilter>('all')
  const [sportValue, setSportValue] = useState<SportFilter>('all')

  const filtered = candidates.filter((candidate) => {
    if (skillValue !== 'all' && candidate.skill_level !== skillValue) {
      return false
    }
    if (sportValue !== 'all' && !candidate.sports.includes(sportValue)) {
      return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      <MatchFilter
        skillValue={skillValue}
        sportValue={sportValue}
        onSkillChange={setSkillValue}
        onSportChange={setSportValue}
      />

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <p className="text-gray-500">
            No players match your filters. Try adjusting them.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((candidate) => (
            <PlayerCard key={candidate.id} player={candidate} />
          ))}
        </div>
      )}
    </div>
  )
}
