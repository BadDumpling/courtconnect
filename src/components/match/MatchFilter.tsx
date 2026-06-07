'use client'

export type SkillFilter = 'all' | 'beginner' | 'intermediate' | 'advanced'
export type SportFilter = 'all' | 'tennis' | 'pickleball'

interface MatchFilterProps {
  skillValue: SkillFilter
  sportValue: SportFilter
  onSkillChange: (v: SkillFilter) => void
  onSportChange: (v: SportFilter) => void
}

export default function MatchFilter({
  skillValue,
  sportValue,
  onSkillChange,
  onSportChange,
}: MatchFilterProps) {
  return (
    <div className="flex flex-wrap items-end gap-4">
      {/* Skill level filter */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="match-filter-skill"
          className="text-sm font-medium text-gray-700"
        >
          Skill level
        </label>
        <select
          id="match-filter-skill"
          value={skillValue}
          onChange={(e) => onSkillChange(e.target.value as SkillFilter)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="all">All skill levels</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      {/* Sport filter */}
      <div className="flex flex-col gap-1">
        <label
          htmlFor="match-filter-sport"
          className="text-sm font-medium text-gray-700"
        >
          Sport
        </label>
        <select
          id="match-filter-sport"
          value={sportValue}
          onChange={(e) => onSportChange(e.target.value as SportFilter)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="all">All sports</option>
          <option value="tennis">Tennis</option>
          <option value="pickleball">Pickleball</option>
        </select>
      </div>
    </div>
  )
}
