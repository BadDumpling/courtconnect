'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createSession } from '@/app/actions/sessions'
import { validateSessionInputs } from '@/lib/validation'
import type { Sport } from '@/types'

interface NewSessionFormProps {
  /** Pre-fills the location field (e.g. when scheduling from a court on the map). */
  initialLocation?: string
  /** Pre-selects the sport (e.g. from the court's supported sport). */
  initialSport?: Sport
}

export default function NewSessionForm({
  initialLocation = '',
  initialSport = 'tennis',
}: NewSessionFormProps) {
  const router = useRouter()
  const [formError, setFormError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError(null)
    setServerError(null)

    const form = e.currentTarget
    const formData = new FormData(form)

    const title = ((formData.get('title') as string | null) ?? '').trim()
    const locationName = ((formData.get('locationName') as string | null) ?? '').trim()
    const scheduledAtRaw = ((formData.get('scheduledAt') as string | null) ?? '').trim()
    const maxPlayers = Number(formData.get('maxPlayers'))

    // Title and location must be non-empty
    if (!title) {
      setFormError('Session title is required.')
      return
    }
    if (!locationName) {
      setFormError('Location is required.')
      return
    }

    // scheduledAt must be a valid date
    const scheduledAt = new Date(scheduledAtRaw)
    if (Number.isNaN(scheduledAt.getTime())) {
      setFormError('A valid date and time is required.')
      return
    }

    // maxPlayers must be an integer
    if (!Number.isInteger(maxPlayers)) {
      setFormError('Maximum players must be a whole number.')
      return
    }

    // Future date + maxPlayers range validation via shared utility
    const validationError = validateSessionInputs(scheduledAt, maxPlayers)
    if (validationError) {
      setFormError(validationError)
      return
    }

    startTransition(async () => {
      const result = await createSession(formData)
      if ('error' in result) {
        setServerError(result.error)
      } else {
        router.push('/sessions')
      }
    })
  }

  const inputClasses =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500 disabled:opacity-50'
  const labelClasses = 'mb-1 block text-sm font-medium text-gray-700'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Sport */}
      <div>
        <label htmlFor="sport" className={labelClasses}>
          Sport
        </label>
        <select
          id="sport"
          name="sport"
          defaultValue={initialSport}
          disabled={isPending}
          className={inputClasses}
        >
          <option value="tennis">Tennis</option>
          <option value="pickleball">Pickleball</option>
        </select>
      </div>

      {/* Title */}
      <div>
        <label htmlFor="title" className={labelClasses}>
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          placeholder="e.g. Saturday morning doubles"
          disabled={isPending}
          className={inputClasses}
        />
      </div>

      {/* Location name */}
      <div>
        <label htmlFor="locationName" className={labelClasses}>
          Location
        </label>
        <input
          id="locationName"
          name="locationName"
          type="text"
          required
          defaultValue={initialLocation}
          placeholder="e.g. Riverside Tennis Courts"
          disabled={isPending}
          className={inputClasses}
        />
      </div>

      {/* Date & time */}
      <div>
        <label htmlFor="scheduledAt" className={labelClasses}>
          Date &amp; time
        </label>
        <input
          id="scheduledAt"
          name="scheduledAt"
          type="datetime-local"
          required
          disabled={isPending}
          className={inputClasses}
        />
      </div>

      {/* Max players */}
      <div>
        <label htmlFor="maxPlayers" className={labelClasses}>
          Max players
        </label>
        <input
          id="maxPlayers"
          name="maxPlayers"
          type="number"
          min={2}
          max={10}
          required
          defaultValue={4}
          disabled={isPending}
          className={inputClasses}
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className={labelClasses}>
          Description <span className="text-gray-400">(optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          placeholder="Add any details players should know…"
          disabled={isPending}
          className={`${inputClasses} resize-none`}
        />
      </div>

      {/* Client-side validation error */}
      {formError && (
        <p className="text-sm text-red-600" role="alert">
          {formError}
        </p>
      )}

      {/* Server error */}
      {serverError && (
        <div
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          {serverError}
        </div>
      )}

      {/* Submit */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Creating…' : 'Create Session'}
        </button>
      </div>
    </form>
  )
}
